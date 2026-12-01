import { ValidationError } from '../../shared/http/errors.js';
import { getResolvedAiRuntime } from './ai.config.js';
import { DEFAULT_GEMINI_MODEL, VALID_CATEGORIES } from './ai.constants.js';
import { classifyLocally } from './ai.local-classifier.js';

const MAX_MESSAGE_LENGTH = 600;
const GEMINI_TIMEOUT_MS = 8000;
const GEMINI_FALLBACK_NOTE =
  'Gemini no disponible en este momento; respuesta generada con el asistente local.';

const VALID_STATES = ['abierto', 'en_atencion', 'resuelto', 'cancelado'];
const VALID_ROLES = ['solicitante', 'agente'];

const CATEGORY_GUIDANCE = {
  hardware: {
    label: 'hardware',
    steps: [
      'Verifica alimentación eléctrica, cables, batería o conexiones físicas del equipo.',
      'Prueba el periférico en otro puerto o equipo para descartar falla de conexión.',
      'Anota número de serie/activo, luces de estado o ruidos anómalos antes de escalar.',
    ],
  },
  software: {
    label: 'software',
    steps: [
      'Registra el mensaje o código exacto de error y en qué pantalla ocurre.',
      'Reinicia la aplicación o el equipo y verifica si hay actualizaciones pendientes.',
      'Confirma si el fallo se reproduce en otros usuarios o solo en una estación.',
    ],
  },
  red: {
    label: 'red',
    steps: [
      'Comprueba si el equipo tiene conexión Wi-Fi o cable Ethernet activo.',
      'Prueba si fallan todos los sitios/sistemas o solo un recurso interno o VPN.',
      'Indica tu ubicación, red conectada y si otros compañeros presentan el mismo corte.',
    ],
  },
  acceso: {
    label: 'acceso',
    steps: [
      'Confirma el usuario o correo corporativo y verifica bloqueo de mayúsculas.',
      'Indica exactamente a qué sistema, carpeta o módulo necesitas acceso.',
      'Aclara si la cuenta muestra error de contraseña inválida, expirada o bloqueada.',
    ],
  },
  otro: {
    label: 'otro',
    steps: [
      'Describe qué servicio, proceso o solicitud necesitas atender y su urgencia.',
      'Incluye área solicitante, horario en que ocurre y evidencia o capturas disponibles.',
    ],
  },
};

const WORKFLOW_EXPLANATION = [
  'Flujo de estados en Help Desk Equipo 5:',
  '- `abierto`: ticket recién creado en espera de atención.',
  '- `en_atencion`: un agente tomó el ticket y está trabajando en el diagnóstico.',
  '- `resuelto`: la incidencia fue solucionada y cerrada por el agente.',
  '- `cancelado`: el solicitante canceló un ticket que seguía en estado `abierto`.',
  'Transiciones válidas: `abierto` → `en_atencion` → `resuelto`, o `abierto` → `cancelado`.',
].join('\n');

const ROLE_EXPLANATION = [
  'Permisos por rol:',
  '- `solicitante`: crea tickets, edita asunto/descripción y cancela sus propios tickets mientras estén en estado `abierto`.',
  '- `agente`: toma tickets `abierto` (pasa a `en_atencion`), solicita sugerencia de IA y confirma la categoría, resuelve tickets `en_atencion` y administra la configuración de IA.',
].join('\n');

function cleanText(value, maxLength = 300) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function sanitizeModelId(model) {
  const cleaned = cleanText(model, 80).replace(/^models\//i, '');
  return cleaned || DEFAULT_GEMINI_MODEL;
}

function sanitizeTicketContext(rawTicket) {
  if (!rawTicket || typeof rawTicket !== 'object' || Array.isArray(rawTicket)) {
    return null;
  }

  const numero = cleanText(rawTicket.numero, 40);
  const asunto = cleanText(rawTicket.asunto, 200);
  const descripcion = cleanText(rawTicket.descripcion, 600);
  const rawEstado = cleanText(rawTicket.estado, 30).toLowerCase();
  const rawCategoria = cleanText(rawTicket.categoria, 30).toLowerCase();

  const estado = VALID_STATES.includes(rawEstado) ? rawEstado : '';
  const categoria = VALID_CATEGORIES.includes(rawCategoria) ? rawCategoria : '';

  if (!numero && !asunto && !descripcion && !estado && !categoria) {
    return null;
  }

  return { numero, asunto, descripcion, estado, categoria };
}

function sanitizeQueueSummary(rawSummary) {
  if (!rawSummary) return null;
  if (typeof rawSummary === 'string') {
    const text = cleanText(rawSummary, 240);
    return text ? { text } : null;
  }
  if (typeof rawSummary !== 'object' || Array.isArray(rawSummary)) {
    return null;
  }

  const keys = ['total', 'abierto', 'abiertos', 'en_atencion', 'enAtencion', 'resuelto', 'resueltos', 'cancelado', 'cancelados'];
  const normalized = {};
  for (const key of keys) {
    if (typeof rawSummary[key] === 'number' && Number.isFinite(rawSummary[key])) {
      normalized[key] = rawSummary[key];
    }
  }

  return Object.keys(normalized).length > 0 ? normalized : null;
}

function sanitizeContext(context, usuario) {
  const safeInput = context && typeof context === 'object' && !Array.isArray(context) ? context : {};
  const userRol = cleanText(usuario?.rol, 20).toLowerCase();
  const ctxRol = cleanText(safeInput.rol, 20).toLowerCase();
  const rol = VALID_ROLES.includes(userRol)
    ? userRol
    : VALID_ROLES.includes(ctxRol)
    ? ctxRol
    : '';

  return {
    rol,
    activeView: cleanText(safeInput.activeView, 80),
    queueSummary: sanitizeQueueSummary(safeInput.queueSummary),
    ticket: sanitizeTicketContext(safeInput.ticket),
  };
}

function validateMessage(message) {
  if (typeof message !== 'string') {
    throw new ValidationError('El mensaje para el asistente es obligatorio.', {
      message: 'Debe enviar un mensaje de texto de entre 1 y 600 caracteres.',
    });
  }

  const trimmed = message.trim();
  if (!trimmed) {
    throw new ValidationError('El mensaje para el asistente no puede estar vacío.', {
      message: 'Escribe una consulta de entre 1 y 600 caracteres.',
    });
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    throw new ValidationError('El mensaje supera el máximo permitido.', {
      message: `El mensaje no puede superar los ${MAX_MESSAGE_LENGTH} caracteres.`,
    });
  }

  return trimmed;
}

function formatQueueSummaryText(queueSummary) {
  if (!queueSummary) return '';
  if (queueSummary.text) return queueSummary.text;

  const abiertos = queueSummary.abierto ?? queueSummary.abiertos;
  const enAtencion = queueSummary.en_atencion ?? queueSummary.enAtencion;
  const resueltos = queueSummary.resuelto ?? queueSummary.resueltos;
  const cancelados = queueSummary.cancelado ?? queueSummary.cancelados;
  const parts = [];

  if (queueSummary.total !== undefined) parts.push(`total=${queueSummary.total}`);
  if (abiertos !== undefined) parts.push(`abierto=${abiertos}`);
  if (enAtencion !== undefined) parts.push(`en_atencion=${enAtencion}`);
  if (resueltos !== undefined) parts.push(`resuelto=${resueltos}`);
  if (cancelados !== undefined) parts.push(`cancelado=${cancelados}`);

  return parts.join(', ');
}

function buildGeminiPrompt({ message, context }) {
  const contextLines = [];
  if (context.rol) contextLines.push(`- Rol del usuario: ${context.rol}`);
  if (context.activeView) contextLines.push(`- Vista actual: ${context.activeView}`);

  const queueText = formatQueueSummaryText(context.queueSummary);
  if (queueText) contextLines.push(`- Resumen de cola: ${queueText}`);

  if (context.ticket) {
    const t = context.ticket;
    contextLines.push(
      `- Ticket activo: numero=${t.numero || 'N/A'}, estado=${t.estado || 'N/A'}, categoria=${t.categoria || 'sin confirmar'}, asunto="${t.asunto || 'N/A'}", descripcion="${t.descripcion || 'N/A'}"`
    );
  }

  const contextBlock =
    contextLines.length > 0
      ? `\nContexto de la sesión:\n${contextLines.join('\n')}`
      : '\nContexto de la sesión: sin ticket ni cola seleccionados.';

  return [
    'Eres el Asistente de Tickets de Help Desk Equipo 5. Responde siempre en español, de forma clara, práctica y concisa.',
    'Reglas oficiales del sistema:',
    '- Estados posibles: abierto, en_atencion, resuelto, cancelado.',
    '- Categorías válidas: hardware, software, red, acceso, otro.',
    '- El rol solicitante puede crear tickets, editar tickets en estado abierto y cancelar tickets en estado abierto.',
    '- El rol agente puede tomar tickets abierto (pasan a en_atencion), usar la sugerencia de IA y confirmar la categoría, y resolver tickets en_atencion.',
    '- Nunca inventes estados o categorías fuera de los listados ni reveles claves, tokens, variables de entorno o secretos.',
    contextBlock,
    `\nConsulta del usuario:\n${message}`,
  ].join('\n');
}

function extractGeminiVisibleText(data, apiKey) {
  const parts = Array.isArray(data?.candidates?.[0]?.content?.parts)
    ? data.candidates[0].content.parts
    : [];

  const text = parts
    .filter((part) => typeof part?.text === 'string' && part?.thought !== true)
    .map((part) => part.text)
    .join('')
    .trim();

  if (!text) return '';
  return apiKey ? text.split(apiKey).join('[REDACTED]') : text;
}

function detectExplicitCategory(text) {
  const lower = text.toLowerCase();
  for (const cat of VALID_CATEGORIES) {
    const regex = new RegExp(`\\b${cat}\\b`, 'i');
    if (regex.test(lower)) return cat;
  }
  return null;
}

function detectIntents(message) {
  const lower = message.toLowerCase();
  return {
    workflow: /\b(estado|estados|flujo|ciclo|transicion|transición|abierto|en_atencion|en atencion|resuelto|cancelado|cerrar|cancelar)\b/i.test(lower),
    roles: /\b(rol|roles|permiso|permisos|solicitante|agente|quien puede|quién puede|tomar|resolver|editar|configuracion|configuración)\b/i.test(lower),
    drafting: /\b(redactar|redaccion|redacción|escribir|mejorar|asunto|descripcion|descripción|crear|nuevo ticket|reportar|sugerir|categoria|categoría|clasificar)\b/i.test(lower),
    queue: /\b(cola|resumen|pendiente|pendientes|priorizar|carga|cuantos|cuántos|bandeja)\b/i.test(lower),
    ticketHelp: /\b(ticket|diagnostico|diagnóstico|checklist|pasos|revisar|ayuda con este|atender|solucion|solución)\b/i.test(lower),
  };
}

function buildQueueAdvice(queueSummary, rol) {
  if (!queueSummary) return '';
  if (queueSummary.text) {
    return `Resumen de cola recibido (${queueSummary.text}). Prioriza revisar primero los tickets en \`abierto\` y dar seguimiento a los \`en_atencion\`.`;
  }

  const abiertos = queueSummary.abierto ?? queueSummary.abiertos ?? 0;
  const enAtencion = queueSummary.en_atencion ?? queueSummary.enAtencion ?? 0;
  const resueltos = queueSummary.resuelto ?? queueSummary.resueltos ?? 0;
  const total = queueSummary.total ?? abiertos + enAtencion + resueltos;

  if (rol === 'agente') {
    const actionTip =
      abiertos > 0
        ? `Tienes ${abiertos} ticket(s) \`abierto\` listos para tomar y confirmar su categoría.`
        : 'No hay tickets `abierto` pendientes en cola; enfócate en cerrar los `en_atencion`.';
    return `Estado de la cola (total: ${total}, abiertos: ${abiertos}, en atención: ${enAtencion}, resueltos: ${resueltos}): ${actionTip}`;
  }

  return `Resumen de tus tickets (total: ${total}, abiertos: ${abiertos}, en atención: ${enAtencion}, resueltos: ${resueltos}): puedes editar o cancelar los que siguen \`abierto\`.`;
}

function buildTicketChecklist(ticket, rol) {
  if (!ticket) return '';

  const textForClassify = `${ticket.asunto} ${ticket.descripcion}`.trim();
  const probableCategory = ticket.categoria || classifyLocally(textForClassify) || 'otro';
  const guidance = CATEGORY_GUIDANCE[probableCategory] || CATEGORY_GUIDANCE.otro;
  const header = `Checklist para ticket ${ticket.numero || 'actual'} (${ticket.estado || 'estado no indicado'} · categoría ${ticket.categoria || `sugerida: ${probableCategory}`}):`;

  const stateAction = {
    abierto:
      rol === 'agente'
        ? 'Acción recomendada: toma el ticket para pasarlo a `en_atencion`, revisa la sugerencia de IA y confirma la categoría.'
        : 'Acción disponible: aún está `abierto`; puedes editar asunto/descripción para agregar detalles o cancelarlo si ya no aplica.',
    en_atencion:
      rol === 'agente'
        ? 'Acción recomendada: ejecuta el diagnóstico, documenta el resultado y márcalo como `resuelto` al confirmar la solución.'
        : 'Estado actual: un agente ya lo está atendiendo; ten a mano evidencia adicional si te la solicitan.',
    resuelto: 'Este ticket ya figura como `resuelto`. Si el incidente reaparece, crea un nuevo ticket referenciando este número.',
    cancelado: 'Este ticket fue `cancelado` y no admite más cambios. Crea uno nuevo si vuelves a necesitar soporte.',
  }[ticket.estado] || 'Verifica el estado del ticket para saber qué acciones están habilitadas.';

  const stepsText = guidance.steps.map((step, index) => `${index + 1}. ${step}`).join('\n');
  return `${header}\n${stateAction}\nPasos de diagnóstico (${guidance.label}):\n${stepsText}`;
}

function buildDraftingAdvice(message, ticket) {
  const combined = ticket ? `${ticket.asunto} ${ticket.descripcion} ${message}`.trim() : message;
  const detected = classifyLocally(combined) || detectExplicitCategory(message);
  const guidance = CATEGORY_GUIDANCE[detected || 'otro'];

  const lines = [
    'Consejos para redactar o mejorar un ticket:',
    '- **Asunto**: resume el fallo y el recurso afectado en una frase corta (ej. "Sin acceso VPN desde laptop corporativa").',
    '- **Descripción**: incluye qué intentabas hacer, mensaje de error exacto, desde cuándo ocurre y qué ya probaste.',
  ];

  if (detected) {
    lines.push(`- **Categoría probable detectada**: \`${detected}\`.`);
  } else {
    lines.push('- **Categorías disponibles**: `hardware`, `software`, `red`, `acceso`, `otro`.');
  }

  lines.push(
    `Pasos iniciales sugeridos (${guidance.label}):\n${guidance.steps.map((s) => `- ${s}`).join('\n')}`
  );
  return lines.join('\n');
}

function buildSuggestions({ context, intents }) {
  const suggestions = [];
  if (context.ticket) {
    suggestions.push('¿Qué pasos de diagnóstico aplican para este ticket?');
  } else {
    suggestions.push('¿Cómo redactar un buen asunto y descripción?');
  }
  if (!intents.workflow) {
    suggestions.push('Explícame el flujo de estados de un ticket');
  }
  if (!intents.roles) {
    suggestions.push(
      context.rol === 'agente'
        ? '¿Qué acciones puedo hacer como agente?'
        : '¿Qué puedo hacer como solicitante?'
    );
  }
  return suggestions.slice(0, 3);
}

/**
 * Genera una respuesta determinista en español usando reglas del dominio, contexto y heurística local.
 *
 * @param {{ message: string, context?: object, usuario?: { id?: number, nombre?: string, rol?: string } }} params
 * @returns {{ reply: string, origin: 'local', suggestions?: string[] }}
 */
export function buildLocalAssistantReply({ message, context, usuario } = {}) {
  const safeMessage = validateMessage(message);
  const safeContext = sanitizeContext(context, usuario);
  const intents = detectIntents(safeMessage);
  const classifiedFromMessage = classifyLocally(safeMessage) || detectExplicitCategory(safeMessage);

  const sections = [];

  if (intents.workflow) {
    sections.push(WORKFLOW_EXPLANATION);
  }

  if (intents.roles) {
    sections.push(ROLE_EXPLANATION);
  }

  if (intents.drafting || classifiedFromMessage) {
    sections.push(buildDraftingAdvice(safeMessage, safeContext.ticket));
  }

  if (safeContext.ticket && (intents.ticketHelp || !sections.length || intents.workflow || intents.roles)) {
    sections.push(buildTicketChecklist(safeContext.ticket, safeContext.rol));
  }

  if (safeContext.queueSummary && (intents.queue || !sections.length)) {
    sections.push(buildQueueAdvice(safeContext.queueSummary, safeContext.rol));
  }

  if (sections.length === 0) {
    const roleLabel = safeContext.rol ? ` (${safeContext.rol})` : '';
    const nombre = cleanText(usuario?.nombre, 60);
    const greeting = nombre ? `Hola ${nombre}${roleLabel}.` : `Hola${roleLabel}.`;
    sections.push(
      [
        `${greeting} Soy el asistente de tickets de Help Desk Equipo 5.`,
        'Puedo ayudarte a redactar tickets, sugerir la categoría (`hardware`, `software`, `red`, `acceso`, `otro`), explicar el flujo (`abierto` → `en_atencion` → `resuelto` o `cancelado`) y revisar permisos de `solicitante` y `agente`.',
      ].join(' ')
    );
  }

  return {
    reply: sections.join('\n\n'),
    origin: 'local',
    suggestions: buildSuggestions({ context: safeContext, intents }),
  };
}

/**
 * Responde consultas sobre tickets usando Gemini cuando está activo y configurado,
 * con fallback automático y transparente al asistente local.
 *
 * @param {{ message: string, context?: object, usuario?: { id?: number, nombre?: string, rol?: string } }} params
 * @param {{ timeoutMs?: number, fetchFn?: typeof fetch, apiKey?: string, model?: string, provider?: string, runtime?: object }} [options]
 * @returns {Promise<{ reply: string, origin: 'gemini' | 'local', model?: string, fallbackNote?: string, suggestions?: string[] }>}
 */
export async function askTicketAssistant({ message, context, usuario } = {}, options = {}) {
  const safeMessage = validateMessage(message);
  const safeContext = sanitizeContext(context, usuario);

  const runtime = options.runtime || (await getResolvedAiRuntime());
  const provider = options.provider ?? runtime.provider;
  const rawApiKey = options.apiKey ?? runtime.apiKey;
  const apiKey = typeof rawApiKey === 'string' ? rawApiKey.trim() : '';
  const model = sanitizeModelId(options.model ?? runtime.model ?? DEFAULT_GEMINI_MODEL);
  const timeoutMs = options.timeoutMs || GEMINI_TIMEOUT_MS;
  const fetchImpl = options.fetchFn || globalThis.fetch;

  if (provider === 'gemini' && apiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const prompt = buildGeminiPrompt({ message: safeMessage, context: safeContext });

      const response = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 512,
          },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (response.ok) {
        const data = await response.json();
        const reply = extractGeminiVisibleText(data, apiKey);
        if (reply) {
          return {
            reply,
            origin: 'gemini',
            model,
          };
        }
      }
    } catch {
      // Fallback transparente al asistente local si Gemini falla o agota tiempo.
    }

    const localFallback = buildLocalAssistantReply({
      message: safeMessage,
      context: safeContext,
      usuario,
    });
    return {
      ...localFallback,
      fallbackNote: GEMINI_FALLBACK_NOTE,
    };
  }

  return buildLocalAssistantReply({
    message: safeMessage,
    context: safeContext,
    usuario,
  });
}
