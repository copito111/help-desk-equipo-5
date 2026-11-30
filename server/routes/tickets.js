import { Router } from 'express';
import { pool, getClient } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { suggestCategory, VALID_CATEGORIES } from '../services/ai-suggestion.js';

export const ticketsRouter = Router();

// Todas las rutas de tickets requieren autenticación
ticketsRouter.use(requireAuth);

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

/**
 * GET /api/tickets
 * Listado de tickets.
 * - Solicitante: solo ve los propios.
 * - Agente: ve la cola completa de solicitudes.
 * Admite filtro optativo ?estado=abierto|en_atencion|resuelto|cancelado
 */
ticketsRouter.get('/', async (req, res, next) => {
  try {
    const { estado } = req.query;
    const params = [];
    const conditions = [];

    if (req.usuario.rol === 'solicitante') {
      params.push(req.usuario.id);
      conditions.push(`t.solicitante_id = $${params.length}`);
    }

    if (estado && typeof estado === 'string') {
      const cleanEstado = estado.trim().toLowerCase();
      const validEstados = ['abierto', 'en_atencion', 'resuelto', 'cancelado'];
      if (validEstados.includes(cleanEstado)) {
        params.push(cleanEstado);
        conditions.push(`t.estado = $${params.length}`);
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const queryText = `
      SELECT t.*,
             us.nombre AS solicitante_nombre, us.email AS solicitante_email,
             ua.nombre AS agente_nombre, ua.email AS agente_email
      FROM tickets t
      JOIN usuarios us ON us.id = t.solicitante_id
      LEFT JOIN usuarios ua ON ua.id = t.agente_id
      ${whereClause}
      ORDER BY t.creado_en DESC, t.id DESC
    `;

    const result = await pool.query(queryText, params);
    const tickets = result.rows.map(formatTicket);

    return res.status(200).json({ tickets });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/tickets
 * Crea una nueva solicitud.
 * Solo permitida para el rol solicitante.
 */
ticketsRouter.post('/', async (req, res, next) => {
  if (req.usuario.rol !== 'solicitante') {
    return res.status(403).json({
      mensaje: 'Acceso denegado. Solo el rol solicitante puede crear tickets.',
    });
  }

  const { asunto, descripcion } = req.body || {};
  const campos = {};

  const cleanAsunto = typeof asunto === 'string' ? asunto.trim() : '';
  const cleanDescripcion = typeof descripcion === 'string' ? descripcion.trim() : '';

  if (!cleanAsunto || cleanAsunto.length < 1 || cleanAsunto.length > 120) {
    campos.asunto = 'El asunto debe tener entre 1 y 120 caracteres';
  }
  if (!cleanDescripcion || cleanDescripcion.length < 1 || cleanDescripcion.length > 2000) {
    campos.descripcion = 'La descripción debe tener entre 1 y 2000 caracteres';
  }

  if (Object.keys(campos).length > 0) {
    return res.status(400).json({
      mensaje: 'Datos del ticket incompletos o inválidos',
      campos,
    });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const insertTicketSql = `
      INSERT INTO tickets (solicitante_id, asunto, descripcion, estado)
      VALUES ($1, $2, $3, 'abierto')
      RETURNING *
    `;
    const ticketResult = await client.query(insertTicketSql, [
      req.usuario.id,
      cleanAsunto,
      cleanDescripcion,
    ]);
    const nuevoTicket = ticketResult.rows[0];

    const insertEventoSql = `
      INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
      VALUES ($1, $2, 'creacion', 'Ticket registrado por el solicitante')
    `;
    await client.query(insertEventoSql, [nuevoTicket.id, req.usuario.id]);

    await client.query('COMMIT');

    nuevoTicket.solicitante_nombre = req.usuario.nombre;
    nuevoTicket.solicitante_email = req.usuario.email;

    return res.status(201).json({
      ticket: formatTicket(nuevoTicket),
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

/**
 * GET /api/tickets/:id
 * Detalle del ticket y su historial de eventos.
 */
ticketsRouter.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ mensaje: 'Identificador de ticket no válido' });
    }

    const ticketResult = await pool.query(
      `SELECT t.*,
              us.nombre AS solicitante_nombre, us.email AS solicitante_email,
              ua.nombre AS agente_nombre, ua.email AS agente_email
       FROM tickets t
       JOIN usuarios us ON us.id = t.solicitante_id
       LEFT JOIN usuarios ua ON ua.id = t.agente_id
       WHERE t.id = $1`,
      [id]
    );

    if (ticketResult.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Ticket no encontrado' });
    }

    const ticketRow = ticketResult.rows[0];

    // Restricción de acceso para solicitante
    if (req.usuario.rol === 'solicitante' && ticketRow.solicitante_id !== req.usuario.id) {
      return res.status(403).json({
        mensaje: 'Acceso denegado. No tiene permisos para consultar este ticket.',
      });
    }

    const eventosResult = await pool.query(
      `SELECT e.id, e.ticket_id, e.actor_id, e.accion, e.detalle, e.creado_en,
              u.nombre AS actor_nombre, u.rol AS actor_rol
       FROM eventos_ticket e
       JOIN usuarios u ON u.id = e.actor_id
       WHERE e.ticket_id = $1
       ORDER BY e.creado_en ASC, e.id ASC`,
      [id]
    );

    return res.status(200).json({
      ticket: formatTicket(ticketRow),
      eventos: eventosResult.rows,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/tickets/:id
 * Edita asunto y/o descripción de un ticket propio en estado 'abierto'.
 * Solo solicitante.
 */
ticketsRouter.patch('/:id', requireRole('solicitante'), async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'Identificador de ticket no válido' });
  }

  const { asunto, descripcion } = req.body || {};
  const campos = {};

  if (asunto !== undefined) {
    const cleanAsunto = typeof asunto === 'string' ? asunto.trim() : '';
    if (cleanAsunto.length < 1 || cleanAsunto.length > 120) {
      campos.asunto = 'El asunto debe tener entre 1 y 120 caracteres';
    }
  }

  if (descripcion !== undefined) {
    const cleanDesc = typeof descripcion === 'string' ? descripcion.trim() : '';
    if (cleanDesc.length < 1 || cleanDesc.length > 2000) {
      campos.descripcion = 'La descripción debe tener entre 1 y 2000 caracteres';
    }
  }

  if (asunto === undefined && descripcion === undefined) {
    return res.status(400).json({
      mensaje: 'Debe proporcionar al menos un campo a modificar (asunto o descripción)',
    });
  }

  if (Object.keys(campos).length > 0) {
    return res.status(400).json({
      mensaje: 'Datos del ticket incompletos o inválidos',
      campos,
    });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const selectSql = `SELECT * FROM tickets WHERE id = $1 FOR UPDATE`;
    const checkResult = await client.query(selectSql, [id]);

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ mensaje: 'Ticket no encontrado' });
    }

    const currentTicket = checkResult.rows[0];

    if (currentTicket.solicitante_id !== req.usuario.id) {
      await client.query('ROLLBACK');
      return res.status(403).json({
        mensaje: 'Acceso denegado. No tiene permisos para editar este ticket.',
      });
    }

    if (currentTicket.estado !== 'abierto') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        mensaje: 'Solo se pueden editar tickets que se encuentren en estado abierto',
      });
    }

    const updatedAsunto = asunto !== undefined ? asunto.trim() : currentTicket.asunto;
    const updatedDesc = descripcion !== undefined ? descripcion.trim() : currentTicket.descripcion;

    const updateSql = `
      UPDATE tickets
      SET asunto = $1, descripcion = $2, actualizado_en = NOW()
      WHERE id = $3
      RETURNING *
    `;
    const updateResult = await client.query(updateSql, [updatedAsunto, updatedDesc, id]);

    await client.query(
      `INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
       VALUES ($1, $2, 'edicion', 'Asunto o descripción modificados por el solicitante')`,
      [id, req.usuario.id]
    );

    await client.query('COMMIT');

    return res.status(200).json({
      ticket: formatTicket(updateResult.rows[0]),
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

/**
 * DELETE /api/tickets/:id
 * Cancelación lógica de un ticket propio en estado 'abierto'.
 * Solo solicitante.
 */
ticketsRouter.delete('/:id', requireRole('solicitante'), async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'Identificador de ticket no válido' });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const selectSql = `SELECT * FROM tickets WHERE id = $1 FOR UPDATE`;
    const checkResult = await client.query(selectSql, [id]);

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ mensaje: 'Ticket no encontrado' });
    }

    const currentTicket = checkResult.rows[0];

    if (currentTicket.solicitante_id !== req.usuario.id) {
      await client.query('ROLLBACK');
      return res.status(403).json({
        mensaje: 'Acceso denegado. No tiene permisos para cancelar este ticket.',
      });
    }

    if (currentTicket.estado !== 'abierto') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        mensaje: 'Solo se pueden cancelar tickets que se encuentren en estado abierto',
      });
    }

    const updateSql = `
      UPDATE tickets
      SET estado = 'cancelado', actualizado_en = NOW()
      WHERE id = $1
      RETURNING *
    `;
    const updateResult = await client.query(updateSql, [id]);

    await client.query(
      `INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
       VALUES ($1, $2, 'cancelacion', 'Ticket cancelado por el solicitante')`,
      [id, req.usuario.id]
    );

    await client.query('COMMIT');

    return res.status(200).json({
      ticket: formatTicket(updateResult.rows[0]),
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

/**
 * POST /api/tickets/:id/tomar
 * Asigna el ticket al agente en sesión y pasa el estado a 'en_atencion'.
 * Utiliza bloqueo / transacción para evitar que dos agentes tomen el mismo ticket concurrentemente.
 */
ticketsRouter.post('/:id/tomar', requireRole('agente'), async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'Identificador de ticket no válido' });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Bloqueo con FOR UPDATE para prevenir condición de carrera
    const selectSql = `SELECT * FROM tickets WHERE id = $1 FOR UPDATE`;
    const checkResult = await client.query(selectSql, [id]);

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ mensaje: 'Ticket no encontrado' });
    }

    const currentTicket = checkResult.rows[0];

    if (currentTicket.estado !== 'abierto') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        mensaje: 'El ticket ya ha sido tomado o no está en estado abierto',
      });
    }

    const updateSql = `
      UPDATE tickets
      SET estado = 'en_atencion', agente_id = $1, actualizado_en = NOW()
      WHERE id = $2 AND estado = 'abierto'
      RETURNING *
    `;
    const updateResult = await client.query(updateSql, [req.usuario.id, id]);

    if (updateResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        mensaje: 'El ticket ya ha sido tomado por otro agente',
      });
    }

    await client.query(
      `INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
       VALUES ($1, $2, 'asignacion', $3)`,
      [id, req.usuario.id, `Ticket tomado para atención por el agente ${req.usuario.nombre}`]
    );

    await client.query('COMMIT');

    const updated = updateResult.rows[0];
    updated.agente_nombre = req.usuario.nombre;
    updated.agente_email = req.usuario.email;

    return res.status(200).json({
      ticket: formatTicket(updated),
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

/**
 * POST /api/tickets/:id/resolver
 * Marca el ticket como 'resuelto'. Solo el agente asignado puede resolverlo.
 */
ticketsRouter.post('/:id/resolver', requireRole('agente'), async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'Identificador de ticket no válido' });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const selectSql = `SELECT * FROM tickets WHERE id = $1 FOR UPDATE`;
    const checkResult = await client.query(selectSql, [id]);

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ mensaje: 'Ticket no encontrado' });
    }

    const currentTicket = checkResult.rows[0];

    if (currentTicket.estado !== 'en_atencion') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        mensaje: 'Solo se pueden resolver tickets que se encuentren en estado en atención',
      });
    }

    if (currentTicket.agente_id !== req.usuario.id) {
      await client.query('ROLLBACK');
      return res.status(403).json({
        mensaje: 'Acceso denegado. Solo el agente asignado a este ticket puede resolverlo.',
      });
    }

    const updateSql = `
      UPDATE tickets
      SET estado = 'resuelto', actualizado_en = NOW()
      WHERE id = $1
      RETURNING *
    `;
    const updateResult = await client.query(updateSql, [id]);

    await client.query(
      `INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
       VALUES ($1, $2, 'resolucion', 'Ticket marcado como resuelto por el agente asignado')`,
      [id, req.usuario.id]
    );

    await client.query('COMMIT');

    const updated = updateResult.rows[0];
    updated.agente_nombre = req.usuario.nombre;
    updated.agente_email = req.usuario.email;

    return res.status(200).json({
      ticket: formatTicket(updated),
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

/**
 * PATCH /api/tickets/:id/categoria
 * Actualiza la categoría del ticket. Solo el agente asignado puede hacerlo en tickets 'en_atencion'.
 */
ticketsRouter.patch('/:id/categoria', requireRole('agente'), async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'Identificador de ticket no válido' });
  }

  const { categoria } = req.body || {};
  const cleanCat = typeof categoria === 'string' ? categoria.trim().toLowerCase() : '';

  if (!VALID_CATEGORIES.includes(cleanCat)) {
    return res.status(400).json({
      mensaje: 'Categoría no válida',
      campos: {
        categoria: `La categoría debe ser una de las siguientes: ${VALID_CATEGORIES.join(', ')}`,
      },
    });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const selectSql = `SELECT * FROM tickets WHERE id = $1 FOR UPDATE`;
    const checkResult = await client.query(selectSql, [id]);

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ mensaje: 'Ticket no encontrado' });
    }

    const currentTicket = checkResult.rows[0];

    if (currentTicket.estado !== 'en_atencion') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        mensaje: 'Solo se puede actualizar la categoría de tickets en estado en atención',
      });
    }

    if (currentTicket.agente_id !== req.usuario.id) {
      await client.query('ROLLBACK');
      return res.status(403).json({
        mensaje: 'Acceso denegado. Solo el agente asignado a este ticket puede modificar su categoría.',
      });
    }

    const updateSql = `
      UPDATE tickets
      SET categoria = $1, actualizado_en = NOW()
      WHERE id = $2
      RETURNING *
    `;
    const updateResult = await client.query(updateSql, [cleanCat, id]);

    await client.query(
      `INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
       VALUES ($1, $2, 'cambio_categoria', $3)`,
      [id, req.usuario.id, `Categoría asignada a: ${cleanCat}`]
    );

    await client.query('COMMIT');

    const updated = updateResult.rows[0];
    updated.agente_nombre = req.usuario.nombre;
    updated.agente_email = req.usuario.email;

    return res.status(200).json({
      ticket: formatTicket(updated),
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

/**
 * POST /api/tickets/:id/sugerencia
 * Obtiene una sugerencia de categoría mediante el proveedor de IA configurado.
 * Requiere que el ticket esté 'en_atencion' y que el agente solicitante sea el asignado.
 * No persiste ni modifica el ticket en la base de datos.
 */
ticketsRouter.post('/:id/sugerencia', requireRole('agente'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ mensaje: 'Identificador de ticket no válido' });
    }

    const ticketResult = await pool.query(
      `SELECT id, asunto, descripcion, estado, agente_id FROM tickets WHERE id = $1`,
      [id]
    );

    if (ticketResult.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Ticket no encontrado' });
    }

    const ticket = ticketResult.rows[0];

    // Solo se permite sugerencia si el ticket está en estado 'en_atencion'
    if (ticket.estado !== 'en_atencion') {
      return res.status(409).json({
        mensaje: 'Solo se puede solicitar sugerencia para tickets que se encuentren en estado en atención',
      });
    }

    // Solo el agente asignado al ticket puede solicitar la sugerencia
    if (ticket.agente_id !== req.usuario.id) {
      return res.status(403).json({
        mensaje: 'Acceso denegado. Solo el agente asignado a este ticket puede solicitar una sugerencia.',
      });
    }

    const suggestion = await suggestCategory({
      asunto: ticket.asunto,
      descripcion: ticket.descripcion,
    });

    return res.status(200).json({
      categoria: suggestion.categoria,
      origen: suggestion.origen,
      ...(suggestion.detalle ? { detalle: suggestion.detalle } : {}),
    });
  } catch (error) {
    next(error);
  }
});
