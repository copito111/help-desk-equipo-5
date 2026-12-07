export const TICKET_ESTADOS = ['abierto', 'en_atencion', 'resuelto', 'cancelado'];

/**
 * Formatea una fila de la tabla tickets al contrato público de la API.
 * Deriva el número HD-XXXX directamente del ID primario.
 * @param {Record<string, any> | null} row
 */
export function formatTicket(row) {
  if (!row) return null;
  return {
    id: row.id,
    numero: `HD-${String(row.id).padStart(4, '0')}`,
    solicitante_id: row.solicitante_id,
    solicitante_nombre: row.solicitante_nombre || undefined,
    solicitante_email: row.solicitante_email || undefined,
    agente_id: row.agente_id || null,
    agente_nombre: row.agente_nombre || undefined,
    agente_email: row.agente_email || undefined,
    asunto: row.asunto,
    descripcion: row.descripcion,
    estado: row.estado,
    categoria: row.categoria || null,
    creado_en: row.creado_en,
    actualizado_en: row.actualizado_en,
  };
}
