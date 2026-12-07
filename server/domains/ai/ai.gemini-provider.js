import { VALID_CATEGORIES, DEFAULT_GEMINI_MODEL } from './ai.constants.js';

function sanitizeModelId(model) {
  return String(model || '').trim().replace(/^models\//i, '');
}

const EXCLUDED_MODEL_PATTERNS = [
  /(^|-)pro($|-)/i,
  /ultra/i,
  /image/i,
  /imagen/i,
  /veo/i,
  /tts/i,
  /audio/i,
  /live/i,
  /robotics/i,
  /computer-use/i,
  /deep-research/i,
  /nano-banana/i,
  /embedding/i,
  /aqa/i,
  /dialog/i,
];

/**
 * Determina si un modelo es apto para clasificación de texto en el nivel gratuito de Google AI Studio.
 * @param {string} modelId
 * @returns {boolean}
 */
export function isFreeTierCompatibleModel(modelId) {
  const id = sanitizeModelId(modelId).toLowerCase();
  if (!id) return false;

  if (EXCLUDED_MODEL_PATTERNS.some((pattern) => pattern.test(id))) {
    return false;
  }

  return (
    (id.startsWith('gemini-') && id.includes('flash')) ||
    id.startsWith('gemma-')
  );
}

function scoreModelPriority(id) {
  let score = 0;
  if (id.startsWith('gemini-')) score += 100;
  if (id.includes('flash-lite')) score += 40;
  else if (id.includes('flash')) score += 50;
  if (id.includes('latest')) score += 20;
  if (id.includes('preview') || id.includes('exp')) score -= 15;
  return score;
}

/**
 * Proveedor externo Google Gemini con dominio fijo, cabecera x-goog-api-key,
 * timeout controlado, manejo de abstención ("ninguna") y errores sanitizados.
 *
 * @param {{ asunto: string, descripcion: string }} params
 * @param {{ timeoutMs?: number, fetchFn?: typeof fetch, apiKey?: string, model?: string }} [options]
 * @returns {Promise<{ categoria: string | null, origen: string, detalle: string }>}
 */
export async function suggestWithGemini({ asunto, descripcion }, options = {}) {
  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY;
  const model = sanitizeModelId(options.model || process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL);
  const timeoutMs = options.timeoutMs || 8000;
  const fetchImpl = options.fetchFn || globalThis.fetch;

  if (!apiKey) {
    return {
      categoria: null,
      origen: 'gemini',
      detalle: 'Proveedor de IA no disponible. Selección manual disponible.',
    };
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const prompt = `Analiza la siguiente solicitud de soporte técnico y clasifícala estrictamente en una de las siguientes categorías en minúsculas: hardware, software, red, acceso, otro. Si existe ambigüedad o falta de información, responde exactamente "ninguna".\n\nAsunto: ${asunto}\nDescripción: ${descripcion}\n\nResponde únicamente con la palabra de la categoría o "ninguna", sin puntuación ni texto adicional.`;

    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 256,
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return {
          categoria: null,
          origen: 'gemini',
          detalle: 'Cuota gratuita de Gemini alcanzada temporalmente. Selección manual disponible.',
        };
      }
      return {
        categoria: null,
        origen: 'gemini',
        detalle: 'No fue posible obtener sugerencia automática. Selección manual disponible.',
      };
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const textPart = parts.find((p) => typeof p?.text === 'string' && !p?.thought) || parts[parts.length - 1];
    const rawText = textPart?.text || '';
    const sanitized = rawText.trim().toLowerCase().replace(/[^a-z]/g, '');

    if (sanitized === 'ninguna' || sanitized === 'ninguno' || !sanitized) {
      return {
        categoria: null,
        origen: 'gemini',
        detalle: 'El modelo no identificó una categoría concluyente. Selección manual disponible.',
      };
    }

    if (VALID_CATEGORIES.includes(sanitized)) {
      return {
        categoria: sanitized,
        origen: 'gemini',
        detalle: 'Sugerencia generada con modelo Gemini',
      };
    }

    return {
      categoria: null,
      origen: 'gemini',
      detalle: 'Respuesta no concluyente. Selección manual disponible.',
    };
  } catch {
    return {
      categoria: null,
      origen: 'gemini',
      detalle: 'Tiempo de espera agotado o servicio de IA no disponible. Selección manual disponible.',
    };
  }
}

/**
 * Consulta a Google Gemini la lista de modelos disponibles que soportan generateContent,
 * filtrando por defecto aquellos compatibles con el nivel gratuito de texto.
 *
 * @param {{ apiKey?: string, freeTierOnly?: boolean }} [params]
 * @param {{ timeoutMs?: number, fetchFn?: typeof fetch }} [options]
 * @returns {Promise<{ ok: boolean, models: Array<{ id: string, displayName: string, description: string }>, totalAvailable?: number, detalle: string }>}
 */
export async function listGeminiModels({ apiKey, freeTierOnly = true } = {}, options = {}) {
  const resolvedKey = (apiKey ?? process.env.GEMINI_API_KEY ?? '').trim();
  const timeoutMs = options.timeoutMs || 6000;
  const fetchImpl = options.fetchFn || globalThis.fetch;

  if (!resolvedKey) {
    return {
      ok: false,
      models: [],
      detalle: 'No hay una API Key de Gemini configurada para consultar modelos.',
    };
  }

  try {
    const collected = [];
    let pageToken = '';

    for (let page = 0; page < 4; page++) {
      const url = pageToken
        ? `https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&pageToken=${encodeURIComponent(pageToken)}`
        : 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100';

      const response = await fetchImpl(url, {
        method: 'GET',
        headers: {
          'x-goog-api-key': resolvedKey,
        },
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!response.ok) {
        if (response.status === 400 || response.status === 401 || response.status === 403) {
          return {
            ok: false,
            models: [],
            detalle: 'La API Key de Gemini fue rechazada o no tiene permisos para listar modelos.',
          };
        }
        if (response.status === 429) {
          return {
            ok: false,
            models: [],
            detalle: 'Límite de cuota de Gemini alcanzado temporalmente.',
          };
        }
        return {
          ok: false,
          models: [],
          detalle: 'No fue posible consultar la lista de modelos en Gemini.',
        };
      }

      const data = await response.json();
      const rawModels = Array.isArray(data?.models) ? data.models : [];
      collected.push(...rawModels);

      if (!data?.nextPageToken) break;
      pageToken = data.nextPageToken;
    }

    const compatible = collected
      .filter(
        (m) =>
          typeof m?.name === 'string' &&
          Array.isArray(m?.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => ({
        id: sanitizeModelId(m.name),
        displayName: m.displayName || sanitizeModelId(m.name),
        description: m.description || '',
      }))
      .filter((m) => m.id);

    const filtered = freeTierOnly
      ? compatible.filter((m) => isFreeTierCompatibleModel(m.id))
      : compatible;

    const models = filtered.sort((a, b) => {
      const scoreDiff = scoreModelPriority(b.id) - scoreModelPriority(a.id);
      if (scoreDiff !== 0) return scoreDiff;
      return b.id.localeCompare(a.id);
    });

    return {
      ok: true,
      models,
      totalAvailable: compatible.length,
      detalle:
        models.length > 0
          ? freeTierOnly
            ? `Se encontraron ${models.length} modelos aptos para API gratuita (de ${compatible.length} totales).`
            : `Se encontraron ${models.length} modelos compatibles con generateContent.`
          : 'No se encontraron modelos compatibles con el filtro aplicado.',
    };
  } catch {
    return {
      ok: false,
      models: [],
      detalle: 'No fue posible conectar con Google Gemini para listar modelos.',
    };
  }
}

function extractSafeGeminiError(errData, apiKey) {
  const raw = typeof errData?.error?.message === 'string' ? errData.error.message.trim() : '';
  if (!raw) return '';
  const withoutKey = apiKey ? raw.split(apiKey).join('[REDACTED]') : raw;
  return withoutKey.slice(0, 260);
}

/**
 * Verifica conectividad y validez de una API Key de Gemini sin exponer credenciales ni trazas internas.
 *
 * @param {{ apiKey?: string, model?: string }} [params]
 * @param {{ timeoutMs?: number, fetchFn?: typeof fetch }} [options]
 * @returns {Promise<{ ok: boolean, model: string, detalle: string }>}
 */
export async function verifyGeminiConnection({ apiKey, model } = {}, options = {}) {
  const resolvedKey = (apiKey ?? process.env.GEMINI_API_KEY ?? '').trim();
  const resolvedModel = sanitizeModelId(model || process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL);
  const timeoutMs = options.timeoutMs || 8000;
  const fetchImpl = options.fetchFn || globalThis.fetch;

  if (!resolvedKey) {
    return {
      ok: false,
      model: resolvedModel,
      detalle: 'No hay una API Key de Gemini configurada para probar.',
    };
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(resolvedModel)}:generateContent`;
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': resolvedKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Responde exactamente: ok' }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 128,
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (response.ok) {
      return {
        ok: true,
        model: resolvedModel,
        detalle: `Conexión verificada correctamente con ${resolvedModel}.`,
      };
    }

    let errData = null;
    try {
      if (typeof response.json === 'function') {
        errData = await response.json();
      }
    } catch {
      errData = null;
    }

    const googleMsg = extractSafeGeminiError(errData, resolvedKey);

    if (/free tier is not available for this project/i.test(googleMsg)) {
      return {
        ok: false,
        model: resolvedModel,
        detalle:
          'Google indicó que el nivel gratuito de Gemini API no está disponible para el proyecto de esta clave (PERMISSION_DENIED). Crea una API Key en un proyecto personal nuevo en Google AI Studio o habilita facturación en ese proyecto.',
      };
    }

    if (response.status === 404) {
      return {
        ok: false,
        model: resolvedModel,
        detalle: `El modelo "${resolvedModel}" no está disponible para esta API Key. Usa "Consultar modelos" para elegir uno válido.`,
      };
    }

    if (response.status === 400) {
      return {
        ok: false,
        model: resolvedModel,
        detalle: googleMsg
          ? `Google rechazó la solicitud (${googleMsg}).`
          : `El modelo "${resolvedModel}" rechazó la solicitud de texto o la API Key no es válida.`,
      };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        model: resolvedModel,
        detalle: googleMsg
          ? `Acceso denegado por Google: ${googleMsg}`
          : 'La API Key de Gemini fue rechazada o no tiene permisos para este modelo.',
      };
    }

    if (response.status === 429) {
      return {
        ok: false,
        model: resolvedModel,
        detalle: `El modelo "${resolvedModel}" excedió la cuota gratuita o no tiene cuota asignada en plan gratuito (429). Prueba otro modelo Flash o Flash-Lite.`,
      };
    }

    return {
      ok: false,
      model: resolvedModel,
      detalle: `El servicio de Gemini respondió con error HTTP ${response.status}.`,
    };
  } catch {
    return {
      ok: false,
      model: resolvedModel,
      detalle: 'No fue posible establecer conexión con Google Gemini.',
    };
  }
}
