import { pool } from '../../shared/db/pool.js';
import { TICKET_ESTADOS } from './ticket.constants.js';

const TICKET_SELECT_WITH_USERS = `
  SELECT t.*,
         us.nombre AS solicitante_nombre, us.email AS solicitante_email,
         ua.nombre AS agente_nombre, ua.email AS agente_email
  FROM tickets t
  JOIN usuarios us ON us.id = t.solicitante_id
  LEFT JOIN usuarios ua ON ua.id = t.agente_id
`;

/**
 * Consulta listado de tickets filtrado por solicitante y/o estado.
 */
export async function findAllTickets({ solicitanteId = null, estado = null } = {}) {
  const params = [];
  const conditions = [];

  if (solicitanteId !== null) {
    params.push(solicitanteId);
    conditions.push(`t.solicitante_id = $${params.length}`);
  }

  if (estado && typeof estado === 'string') {
    const cleanEstado = estado.trim().toLowerCase();
    if (TICKET_ESTADOS.includes(cleanEstado)) {
      params.push(cleanEstado);
      conditions.push(`t.estado = $${params.length}`);
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await pool.query(
    `${TICKET_SELECT_WITH_USERS}
     ${whereClause}
     ORDER BY t.creado_en DESC, t.id DESC`,
    params
  );

  return result.rows;
}

/**
 * Consulta el detalle de un ticket junto con los datos de solicitante y agente.
 */
export async function findTicketById(id) {
  const result = await pool.query(
    `${TICKET_SELECT_WITH_USERS}
     WHERE t.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

/**
 * Consulta la fila del ticket bloqueándola para actualización atómica (FOR UPDATE).
 */
export async function findTicketForUpdate(client, id) {
  const result = await client.query(`SELECT * FROM tickets WHERE id = $1 FOR UPDATE`, [id]);
  return result.rows[0] || null;
}

/**
 * Consulta el historial cronológico de eventos de un ticket.
 */
export async function findEventsByTicketId(id) {
  const result = await pool.query(
    `SELECT e.id, e.ticket_id, e.actor_id, e.accion, e.detalle, e.creado_en,
            u.nombre AS actor_nombre, u.rol AS actor_rol
     FROM eventos_ticket e
     JOIN usuarios u ON u.id = e.actor_id
     WHERE e.ticket_id = $1
     ORDER BY e.creado_en ASC, e.id ASC`,
    [id]
  );
  return result.rows;
}

export async function insertTicket(client, { solicitanteId, asunto, descripcion }) {
  const result = await client.query(
    `INSERT INTO tickets (solicitante_id, asunto, descripcion, estado)
     VALUES ($1, $2, $3, 'abierto')
     RETURNING *`,
    [solicitanteId, asunto, descripcion]
  );
  return result.rows[0];
}

export async function updateTicketFields(client, id, { asunto, descripcion }) {
  const result = await client.query(
    `UPDATE tickets
     SET asunto = $1, descripcion = $2, actualizado_en = NOW()
     WHERE id = $3
     RETURNING *`,
    [asunto, descripcion, id]
  );
  return result.rows[0];
}

export async function updateTicketStatusCancelled(client, id) {
  const result = await client.query(
    `UPDATE tickets
     SET estado = 'cancelado', actualizado_en = NOW()
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

export async function assignTicketToAgent(client, id, agenteId) {
  const result = await client.query(
    `UPDATE tickets
     SET estado = 'en_atencion', agente_id = $1, actualizado_en = NOW()
     WHERE id = $2 AND estado = 'abierto'
     RETURNING *`,
    [agenteId, id]
  );
  return result.rows[0] || null;
}

export async function updateTicketStatusResolved(client, id) {
  const result = await client.query(
    `UPDATE tickets
     SET estado = 'resuelto', actualizado_en = NOW()
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

export async function updateTicketCategory(client, id, categoria) {
  const result = await client.query(
    `UPDATE tickets
     SET categoria = $1, actualizado_en = NOW()
     WHERE id = $2
     RETURNING *`,
    [categoria, id]
  );
  return result.rows[0];
}

export async function insertTicketEvent(client, { ticketId, actorId, accion, detalle }) {
  await client.query(
    `INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
     VALUES ($1, $2, $3, $4)`,
    [ticketId, actorId, accion, detalle]
  );
}
