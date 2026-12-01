import { ValidationError } from '../../shared/http/errors.js';
import { VALID_CATEGORIES } from '../ai/ai.constants.js';

/**
 * Valida y convierte el parámetro :id en un entero positivo.
 */
export function parseTicketId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError('Identificador de ticket no válido');
  }
  return id;
}

/**
 * Valida asunto y descripción obligatorios para crear un ticket (HU-01).
 */
export function validateCreateTicketPayload(body) {
  const { asunto, descripcion } = body || {};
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
    throw new ValidationError('Datos del ticket incompletos o inválidos', campos);
  }

  return { asunto: cleanAsunto, descripcion: cleanDescripcion };
}

/**
 * Valida campos parciales para editar un ticket abierto (HU-04).
 */
export function validateUpdateTicketPayload(body) {
  const { asunto, descripcion } = body || {};
  const campos = {};
  const updates = {};

  if (asunto === undefined && descripcion === undefined) {
    throw new ValidationError('Debe proporcionar al menos un campo a modificar (asunto o descripción)');
  }

  if (asunto !== undefined) {
    const cleanAsunto = typeof asunto === 'string' ? asunto.trim() : '';
    if (cleanAsunto.length < 1 || cleanAsunto.length > 120) {
      campos.asunto = 'El asunto debe tener entre 1 y 120 caracteres';
    } else {
      updates.asunto = cleanAsunto;
    }
  }

  if (descripcion !== undefined) {
    const cleanDesc = typeof descripcion === 'string' ? descripcion.trim() : '';
    if (cleanDesc.length < 1 || cleanDesc.length > 2000) {
      campos.descripcion = 'La descripción debe tener entre 1 y 2000 caracteres';
    } else {
      updates.descripcion = cleanDesc;
    }
  }

  if (Object.keys(campos).length > 0) {
    throw new ValidationError('Datos del ticket incompletos o inválidos', campos);
  }

  return updates;
}

/**
 * Valida la categoría asignada al ticket (HU-05 / HU-06).
 */
export function validateCategoryPayload(body) {
  const { categoria } = body || {};
  const cleanCat = typeof categoria === 'string' ? categoria.trim().toLowerCase() : '';

  if (!VALID_CATEGORIES.includes(cleanCat)) {
    throw new ValidationError('Categoría no válida', {
      categoria: `La categoría debe ser una de las siguientes: ${VALID_CATEGORIES.join(', ')}`,
    });
  }

  return cleanCat;
}
