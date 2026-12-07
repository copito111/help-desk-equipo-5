import { withTransaction } from '../../shared/db/pool.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../shared/http/errors.js';
import { suggestCategory } from '../ai/ai.service.js';
import { formatTicket } from './ticket.constants.js';
import {
  parseTicketId,
  validateCategoryPayload,
  validateCreateTicketPayload,
  validateUpdateTicketPayload,
} from './ticket.validators.js';
import {
  assignTicketToAgent,
  findAllTickets,
  findEventsByTicketId,
  findTicketById,
  findTicketForUpdate,
  insertTicket,
  insertTicketEvent,
  updateTicketCategory,
  updateTicketFields,
  updateTicketStatusCancelled,
  updateTicketStatusResolved,
} from './ticket.repository.js';

/**
 * HU-03: Lista tickets según rol (solicitante ve solo propios; agente ve toda la cola).
 */
export async function listTicketsForUser(usuario, estadoFilter) {
  const solicitanteId = usuario.rol === 'solicitante' ? usuario.id : null;
  const rows = await findAllTickets({ solicitanteId, estado: estadoFilter });
  return rows.map(formatTicket);
}

/**
 * HU-01: Registra un nuevo ticket en estado 'abierto' y su evento inicial en una transacción.
 */
export async function createTicketForSolicitante(usuario, body) {
  if (usuario.rol !== 'solicitante') {
    throw new ForbiddenError('Acceso denegado. Solo el rol solicitante puede crear tickets.');
  }

  const { asunto, descripcion } = validateCreateTicketPayload(body);

  const created = await withTransaction(async (client) => {
    const ticket = await insertTicket(client, {
      solicitanteId: usuario.id,
      asunto,
      descripcion,
    });

    await insertTicketEvent(client, {
      ticketId: ticket.id,
      actorId: usuario.id,
      accion: 'creacion',
      detalle: 'Ticket registrado por el solicitante',
    });

    return ticket;
  });

  created.solicitante_nombre = usuario.nombre;
  created.solicitante_email = usuario.email;
  return formatTicket(created);
}

/**
 * HU-03: Obtiene el detalle y el historial de eventos de un ticket.
 */
export async function getTicketDetailForUser(usuario, rawId) {
  const id = parseTicketId(rawId);
  const ticketRow = await findTicketById(id);

  if (!ticketRow) {
    throw new NotFoundError('Ticket no encontrado');
  }

  if (usuario.rol === 'solicitante' && ticketRow.solicitante_id !== usuario.id) {
    throw new ForbiddenError('Acceso denegado. No tiene permisos para consultar este ticket.');
  }

  const eventos = await findEventsByTicketId(id);
  return {
    ticket: formatTicket(ticketRow),
    eventos,
  };
}

/**
 * Helper interno compartido para operaciones del solicitante sobre tickets propios en estado abierto.
 */
function assertSolicitanteOpenTicket(ticket, usuario, messages) {
  if (!ticket) {
    throw new NotFoundError('Ticket no encontrado');
  }
  if (ticket.solicitante_id !== usuario.id) {
    throw new ForbiddenError(messages.notOwner);
  }
  if (ticket.estado !== 'abierto') {
    throw new ConflictError(messages.invalidState);
  }
}

/**
 * HU-04: Edita asunto/descripción de un ticket propio mientras siga en estado 'abierto'.
 */
export async function updateOpenTicketForSolicitante(usuario, rawId, body) {
  const id = parseTicketId(rawId);
  const updates = validateUpdateTicketPayload(body);

  const updated = await withTransaction(async (client) => {
    const current = await findTicketForUpdate(client, id);
    assertSolicitanteOpenTicket(current, usuario, {
      notOwner: 'Acceso denegado. No tiene permisos para editar este ticket.',
      invalidState: 'Solo se pueden editar tickets que se encuentren en estado abierto',
    });

    const row = await updateTicketFields(client, id, {
      asunto: updates.asunto !== undefined ? updates.asunto : current.asunto,
      descripcion: updates.descripcion !== undefined ? updates.descripcion : current.descripcion,
    });

    await insertTicketEvent(client, {
      ticketId: id,
      actorId: usuario.id,
      accion: 'edicion',
      detalle: 'Asunto o descripción modificados por el solicitante',
    });

    return row;
  });

  return formatTicket(updated);
}

/**
 * HU-04: Cancela lógicamente un ticket propio mientras siga en estado 'abierto'.
 */
export async function cancelOpenTicketForSolicitante(usuario, rawId) {
  const id = parseTicketId(rawId);

  const updated = await withTransaction(async (client) => {
    const current = await findTicketForUpdate(client, id);
    assertSolicitanteOpenTicket(current, usuario, {
      notOwner: 'Acceso denegado. No tiene permisos para cancelar este ticket.',
      invalidState: 'Solo se pueden cancelar tickets que se encuentren en estado abierto',
    });

    const row = await updateTicketStatusCancelled(client, id);

    await insertTicketEvent(client, {
      ticketId: id,
      actorId: usuario.id,
      accion: 'cancelacion',
      detalle: 'Ticket cancelado por el solicitante',
    });

    return row;
  });

  return formatTicket(updated);
}

/**
 * HU-05: Toma un ticket abierto de forma atómica con bloqueo de fila (FOR UPDATE).
 */
export async function takeOpenTicketForAgent(usuario, rawId) {
  const id = parseTicketId(rawId);

  const updated = await withTransaction(async (client) => {
    const current = await findTicketForUpdate(client, id);
    if (!current) {
      throw new NotFoundError('Ticket no encontrado');
    }
    if (current.estado !== 'abierto') {
      throw new ConflictError('El ticket ya ha sido tomado o no está en estado abierto');
    }

    const row = await assignTicketToAgent(client, id, usuario.id);
    if (!row) {
      throw new ConflictError('El ticket ya ha sido tomado por otro agente');
    }

    await insertTicketEvent(client, {
      ticketId: id,
      actorId: usuario.id,
      accion: 'asignacion',
      detalle: `Ticket tomado para atención por el agente ${usuario.nombre}`,
    });

    return row;
  });

  updated.agente_nombre = usuario.nombre;
  updated.agente_email = usuario.email;
  return formatTicket(updated);
}

/**
 * Helper interno compartido para operaciones que exigen ticket en_atencion y agente asignado.
 */
function assertAssignedInAttention(ticket, usuario, messages) {
  if (!ticket) {
    throw new NotFoundError('Ticket no encontrado');
  }
  if (ticket.estado !== 'en_atencion') {
    throw new ConflictError(messages.invalidState);
  }
  if (ticket.agente_id !== usuario.id) {
    throw new ForbiddenError(messages.notAssigned);
  }
}

/**
 * HU-05: Marca como resuelto un ticket asignado en atención.
 */
export async function resolveAssignedTicketForAgent(usuario, rawId) {
  const id = parseTicketId(rawId);

  const updated = await withTransaction(async (client) => {
    const current = await findTicketForUpdate(client, id);
    assertAssignedInAttention(current, usuario, {
      invalidState: 'Solo se pueden resolver tickets que se encuentren en estado en atención',
      notAssigned: 'Acceso denegado. Solo el agente asignado a este ticket puede resolverlo.',
    });

    const row = await updateTicketStatusResolved(client, id);

    await insertTicketEvent(client, {
      ticketId: id,
      actorId: usuario.id,
      accion: 'resolucion',
      detalle: 'Ticket marcado como resuelto por el agente asignado',
    });

    return row;
  });

  updated.agente_nombre = usuario.nombre;
  updated.agente_email = usuario.email;
  return formatTicket(updated);
}

/**
 * HU-05 & HU-06: Guarda explícitamente la categoría técnica de un ticket asignado en atención.
 */
export async function updateCategoryForAssignedAgent(usuario, rawId, body) {
  const id = parseTicketId(rawId);
  const categoria = validateCategoryPayload(body);

  const updated = await withTransaction(async (client) => {
    const current = await findTicketForUpdate(client, id);
    assertAssignedInAttention(current, usuario, {
      invalidState: 'Solo se puede actualizar la categoría de tickets en estado en atención',
      notAssigned: 'Acceso denegado. Solo el agente asignado a este ticket puede modificar su categoría.',
    });

    const row = await updateTicketCategory(client, id, categoria);

    await insertTicketEvent(client, {
      ticketId: id,
      actorId: usuario.id,
      accion: 'cambio_categoria',
      detalle: `Categoría asignada a: ${categoria}`,
    });

    return row;
  });

  updated.agente_nombre = usuario.nombre;
  updated.agente_email = usuario.email;
  return formatTicket(updated);
}

/**
 * HU-06: Solicita una sugerencia de categoría al dominio de IA sin modificar el ticket.
 */
export async function suggestCategoryForAssignedAgent(usuario, rawId) {
  const id = parseTicketId(rawId);
  const ticket = await findTicketById(id);

  assertAssignedInAttention(ticket, usuario, {
    invalidState: 'Solo se puede solicitar sugerencia para tickets que se encuentren en estado en atención',
    notAssigned: 'Acceso denegado. Solo el agente asignado a este ticket puede solicitar una sugerencia.',
  });

  const suggestion = await suggestCategory({
    asunto: ticket.asunto,
    descripcion: ticket.descripcion,
  });

  return {
    categoria: suggestion.categoria,
    origen: suggestion.origen,
    ...(suggestion.detalle ? { detalle: suggestion.detalle } : {}),
  };
}
