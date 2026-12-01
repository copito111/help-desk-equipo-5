import { pool } from '../../shared/db/pool.js';
import { generateSessionToken, hashToken } from './auth.crypto.js';

export const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'hd_session';
export const SESSION_DURATION_HOURS = Number(process.env.SESSION_MAX_AGE_HOURS || 24);
export const SESSION_MAX_AGE_MS = SESSION_DURATION_HOURS * 60 * 60 * 1000;

export function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: SESSION_MAX_AGE_MS,
  };
}

export function getClearCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
  };
}

/**
 * Crea una sesión para un usuario, guardando únicamente el hash del token en PostgreSQL.
 * @param {number} usuarioId
 * @param {import('pg').PoolClient|null} client
 * @returns {Promise<{ token: string, expiraEn: Date }>}
 */
export async function createSession(usuarioId, client = null) {
  const executor = client || pool;
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiraEn = new Date(Date.now() + SESSION_MAX_AGE_MS);

  await executor.query(
    `INSERT INTO sesiones (token_hash, usuario_id, expira_en)
     VALUES ($1, $2, $3)`,
    [tokenHash, usuarioId, expiraEn]
  );

  return { token, expiraEn };
}

/**
 * Valida un token de sesión contra la base de datos y recupera el usuario asociado.
 * @param {string} token
 * @param {import('pg').PoolClient|null} client
 * @returns {Promise<{ id: number, nombre: string, email: string, rol: string } | null>}
 */
export async function validateSession(token, client = null) {
  if (!token || typeof token !== 'string') return null;

  const executor = client || pool;
  const tokenHash = hashToken(token);

  const result = await executor.query(
    `SELECT u.id, u.nombre, u.email, u.rol, s.expira_en
     FROM sesiones s
     JOIN usuarios u ON u.id = s.usuario_id
     WHERE s.token_hash = $1 AND s.expira_en > NOW()`,
    [tokenHash]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    rol: row.rol,
  };
}

/**
 * Invalida una sesión eliminándola de PostgreSQL.
 * @param {string} token
 * @param {import('pg').PoolClient|null} client
 */
export async function destroySession(token, client = null) {
  if (!token || typeof token !== 'string') return;

  const executor = client || pool;
  const tokenHash = hashToken(token);

  await executor.query(
    `DELETE FROM sesiones WHERE token_hash = $1`,
    [tokenHash]
  );
}

/**
 * Limpia sesiones vencidas de la base de datos.
 * @param {import('pg').PoolClient|null} client
 * @returns {Promise<number>} Cantidad de sesiones eliminadas
 */
export async function cleanExpiredSessions(client = null) {
  const executor = client || pool;
  const result = await executor.query(
    `DELETE FROM sesiones WHERE expira_en <= NOW()`
  );
  return result.rowCount || 0;
}
