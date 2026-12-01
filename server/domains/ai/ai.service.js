import { VALID_CATEGORIES } from './ai.constants.js';
import { classifyLocally } from './ai.local-classifier.js';
import { suggestWithGemini } from './ai.gemini-provider.js';
import { getResolvedAiRuntime } from './ai.config.js';

export { VALID_CATEGORIES, classifyLocally };

/**
 * Servicio de sugerencia de categoría (HU-06).
 * No persiste ni modifica el ticket en base de datos.
 *
 * @param {{ asunto: string, descripcion: string }} params
 * @param {{ timeoutMs?: number, fetchFn?: typeof fetch, apiKey?: string, model?: string }} [options]
 * @returns {Promise<{ categoria: string | null, origen: string, detalle?: string }>}
 */
export async function suggestCategory({ asunto, descripcion }, options = {}) {
  const runtime = await getResolvedAiRuntime();
  const provider = runtime.provider;

  if (provider === 'local') {
    const fullText = `${asunto || ''} ${descripcion || ''}`.trim();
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
    return suggestWithGemini(
      { asunto, descripcion },
      {
        ...options,
        apiKey: options.apiKey ?? runtime.apiKey,
        model: options.model ?? runtime.model,
      }
    );
  }

  return {
    categoria: null,
    origen: provider,
    detalle: 'Proveedor de IA no reconocido o inactivo. Selección manual disponible.',
  };
}
