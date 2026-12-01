import crypto from 'node:crypto';
import { query } from '../../shared/db/pool.js';
import { ValidationError } from '../../shared/http/errors.js';
import { AI_PROVIDERS, DEFAULT_GEMINI_MODEL } from './ai.constants.js';

const MODEL_SLUG_REGEX = /^[a-zA-Z0-9._-]{2,80}$/;

function getEncryptionKey() {
  const secret = process.env.AI_CONFIG_SECRET || '';
  return /^[\da-f]{64}$/i.test(secret) ? crypto.createHash('sha256').update(secret).digest() : null;
}

export function encryptSecret(plainText) {
  const key = getEncryptionKey();
  if (!key) {
    throw new ValidationError('El servidor no puede guardar claves de Gemini.', {
      apiKey: 'Configura AI_CONFIG_SECRET en el servidor para guardar la clave.',
    });
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSecret(payload) {
  if (!payload || typeof payload !== 'string') return '';
  const key = getEncryptionKey();
  const parts = payload.split(':');
  if (!key || parts.length !== 3) return '';
  try {
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '';
  }
}

export function maskApiKey(rawKey) {
  if (!rawKey || typeof rawKey !== 'string') return null;
  const trimmed = rawKey.trim();
  if (!trimmed) return null;
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

async function readDbConfigRow() {
  try {
    const result = await query(
      `SELECT provider, model, api_key_encrypted, api_key_masked, actualizado_en
       FROM configuracion_ia
       WHERE id = 1`
    );
    return result.rows[0] || null;
  } catch {
    return null;
  }
}

function getEnvDefaults() {
  const envProvider = (process.env.AI_PROVIDER || 'local').trim().toLowerCase();
  const provider = AI_PROVIDERS.includes(envProvider) ? envProvider : 'local';
  const model = (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  return { provider, model, apiKey };
}

/**
 * Devuelve la configuración pública de IA (nunca expone la clave en texto plano).
 */
export async function getPublicAiConfig() {
  const row = await readDbConfigRow();
  const env = getEnvDefaults();

  const hasDbKey = Boolean(decryptSecret(row?.api_key_encrypted));
  const hasEnvKey = Boolean(env.apiKey);

  return {
    provider: row?.provider || env.provider,
    model: row?.model || env.model,
    hasApiKey: hasDbKey || hasEnvKey,
    canStoreApiKey: Boolean(getEncryptionKey()),
    storedKeyUnavailable: Boolean(row?.api_key_encrypted) && !hasDbKey,
    apiKeyMasked: hasDbKey
      ? row.api_key_masked || '••••••••'
      : hasEnvKey
      ? maskApiKey(env.apiKey)
      : null,
    keySource: hasDbKey ? 'database' : hasEnvKey ? 'env' : 'none',
    updatedAt: row?.actualizado_en ? new Date(row.actualizado_en).toISOString() : null,
  };
}

/**
 * Resuelve la configuración efectiva de IA para uso interno en servidor.
 */
export async function getResolvedAiRuntime() {
  const env = getEnvDefaults();
  const row = await readDbConfigRow();

  if (!row) {
    return env;
  }

  const decryptedKey = row.api_key_encrypted ? decryptSecret(row.api_key_encrypted) : '';
  return {
    provider: AI_PROVIDERS.includes(row.provider) ? row.provider : env.provider,
    model: row.model || env.model,
    apiKey: decryptedKey || env.apiKey,
  };
}

/**
 * Valida y persiste la configuración de proveedor y API Key de Gemini en PostgreSQL.
 */
export async function saveAiConfig(actorId, payload = {}) {
  const currentRow = await readDbConfigRow();
  const env = getEnvDefaults();

  const rawProvider =
    payload.provider !== undefined
      ? String(payload.provider).trim().toLowerCase()
      : currentRow?.provider || env.provider;

  const campos = {};
  if (!AI_PROVIDERS.includes(rawProvider)) {
    campos.provider = 'Proveedor no válido. Use "local" o "gemini".';
  }

  const rawModel = (
    payload.model !== undefined
      ? String(payload.model)
      : currentRow?.model || env.model
  )
    .trim()
    .replace(/^models\//i, '');

  if (!rawModel || !MODEL_SLUG_REGEX.test(rawModel)) {
    campos.model = 'El modelo debe tener entre 2 y 80 caracteres alfanuméricos o guiones.';
  }

  let nextEncrypted = currentRow?.api_key_encrypted || null;
  let nextMasked = currentRow?.api_key_masked || null;

  if (payload.apiKey !== undefined && payload.apiKey !== null) {
    const trimmedKey = String(payload.apiKey).trim();
    if (trimmedKey.length > 0) {
      if (trimmedKey.length < 10 || trimmedKey.length > 256 || /\s/.test(trimmedKey)) {
        campos.apiKey = 'La API Key de Gemini debe tener entre 10 y 256 caracteres sin espacios.';
      } else {
        nextEncrypted = encryptSecret(trimmedKey);
        nextMasked = maskApiKey(trimmedKey);
      }
    }
  }

  const hasAvailableKey = Boolean(decryptSecret(nextEncrypted) || env.apiKey);
  if (rawProvider === 'gemini' && !hasAvailableKey && !campos.apiKey) {
    campos.apiKey = 'Debe ingresar una API Key de Gemini para activar este proveedor.';
  }

  if (Object.keys(campos).length > 0) {
    throw new ValidationError('Datos de configuración de IA inválidos.', campos);
  }

  await query(
    `INSERT INTO configuracion_ia (id, provider, model, api_key_encrypted, api_key_masked, actualizado_por, actualizado_en)
     VALUES (1, $1, $2, $3, $4, $5, NOW())
     ON CONFLICT (id) DO UPDATE SET
       provider = EXCLUDED.provider,
       model = EXCLUDED.model,
       api_key_encrypted = EXCLUDED.api_key_encrypted,
       api_key_masked = EXCLUDED.api_key_masked,
       actualizado_por = EXCLUDED.actualizado_por,
       actualizado_en = NOW()`,
    [rawProvider, rawModel, nextEncrypted, nextMasked, actorId]
  );

  return getPublicAiConfig();
}

/**
 * Elimina la API Key almacenada en base de datos y revierte a heurística local si no hay clave en .env.
 */
export async function clearStoredGeminiKey(actorId) {
  const currentRow = await readDbConfigRow();
  const env = getEnvDefaults();
  const nextProvider = env.apiKey ? (currentRow?.provider || 'local') : 'local';
  const nextModel = currentRow?.model || env.model;

  await query(
    `INSERT INTO configuracion_ia (id, provider, model, api_key_encrypted, api_key_masked, actualizado_por, actualizado_en)
     VALUES (1, $1, $2, NULL, NULL, $3, NOW())
     ON CONFLICT (id) DO UPDATE SET
       provider = EXCLUDED.provider,
       api_key_encrypted = NULL,
       api_key_masked = NULL,
       actualizado_por = EXCLUDED.actualizado_por,
       actualizado_en = NOW()`,
    [nextProvider, nextModel, actorId]
  );

  return getPublicAiConfig();
}
