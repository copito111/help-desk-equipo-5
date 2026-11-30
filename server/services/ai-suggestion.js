export const VALID_CATEGORIES = ['hardware', 'software', 'red', 'acceso', 'otro'];

const CATEGORY_PATTERNS = {
  red: /\b(red|redes|wifi|wi-fi|internet|conexion|conexión|ethernet|vpn|dns|ip|enlace|enlaces|enrutador|router|switch)\b/i,
  acceso: /\b(acceso|accesos|clave|claves|password|passwords|contraseña|contraseñas|usuario|usuarios|permiso|permisos|login|autenticacion|autenticación|bloqueado|bloqueada|credencial|credenciales)\b/i,
  hardware: /\b(hardware|teclado|teclados|mouse|pantalla|pantallas|monitor|monitores|disco|discos|ram|impresora|impresoras|cargador|cargadores|corriente|enciende|bateria|batería|procesador|computador|computadores|laptop|laptops|servidor|servidores|pc)\b/i,
  software: /\b(software|windows|office|excel|word|bug|bugs|error|errores|sistema|sistemas|instalacion|instalación|programa|programas|actualizacion|actualización|app|apps|crash|aplicacion|aplicación|aplicaciones)\b/i,
};

/**
 * Heurística local determinista con límites de palabra (\b).
 * Devuelve null si no hay señales o si existen señales claras de múltiples categorías.
 *
 * @param {string} text
 * @returns {string | null}
 */
export function classifyLocally(text) {
  const clean = (text || '').toLowerCase();
  if (!clean.trim()) return null;

  const detected = [];

  for (const [categoria, pattern] of Object.entries(CATEGORY_PATTERNS)) {
    if (pattern.test(clean)) {
      detected.push(categoria);
    }
  }

  // Si no hay señales claras o hay ambigüedad con múltiples categorías, devuelve null
  if (detected.length === 1) {
    return detected[0];
  }

  return null;
}

/**
 * Servicio de sugerencia de categoría.
 * No persiste ni modifica el ticket en base de datos.
 *
 * @param {{ asunto: string, descripcion: string }} params
 * @param {{ timeoutMs?: number, fetchFn?: typeof fetch }} [options]
 * @returns {Promise<{ categoria: string | null, origen: string, detalle?: string }>}
 */
export async function suggestCategory({ asunto, descripcion }, options = {}) {
  const provider = (process.env.AI_PROVIDER || 'local').trim().toLowerCase();
  const fullText = `${asunto || ''} ${descripcion || ''}`.trim();

  if (provider === 'local') {
    const categoria = classifyLocally(fullText);
    return {
      categoria,
      origen: 'local',
      detalle: categoria
        ? 'Sugerencia generada mediante heurística local de desarrollo'
        : 'No se detectó una categoría concluyente. Selección manual disponible.',
    };
  }

  if (provider === 'gemini') {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const timeoutMs = options.timeoutMs || 5000;
    const fetchImpl = options.fetchFn || globalThis.fetch;

    if (!apiKey) {
      return {
        categoria: null,
        origen: 'gemini',
        detalle: 'Proveedor de IA no disponible. Selección manual disponible.',
      };
    }

    try {
      // Dominio fijo de Gemini y clave mediante encabezado x-goog-api-key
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
            maxOutputTokens: 10,
          },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!response.ok) {
        return {
          categoria: null,
          origen: 'gemini',
          detalle: 'No fue posible obtener sugerencia automática. Selección manual disponible.',
        };
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const sanitized = rawText.trim().toLowerCase().replace(/[^a-z]/g, '');

      // Manejo de abstención o respuesta no concluyente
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
      // Errores sanitizados sin filtrar detalles de transporte ni URL
      return {
        categoria: null,
        origen: 'gemini',
        detalle: 'Tiempo de espera agotado o servicio de IA no disponible. Selección manual disponible.',
      };
    }
  }

  return {
    categoria: null,
    origen: provider,
    detalle: 'Proveedor de IA no reconocido o inactivo. Selección manual disponible.',
  };
}
