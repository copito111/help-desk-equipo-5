export const ASUNTO_MIN_LENGTH = 1;
export const ASUNTO_MAX_LENGTH = 120;
export const DESCRIPCION_MIN_LENGTH = 1;
export const DESCRIPCION_MAX_LENGTH = 2000;

const FORBIDDEN_CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export function validateTicketFields({ asunto, descripcion }) {
  const errors = {};
  const rawAsunto = typeof asunto === 'string' ? asunto : '';
  const rawDescripcion = typeof descripcion === 'string' ? descripcion : '';
  const cleanAsunto = rawAsunto.trim();
  const cleanDescripcion = rawDescripcion.trim();

  if (!cleanAsunto) {
    errors.asunto = 'El asunto es obligatorio y no puede consistir solo de espacios';
  } else if (FORBIDDEN_CONTROL_CHARS.test(cleanAsunto)) {
    errors.asunto = 'El asunto contiene caracteres de control no permitidos';
  } else if (cleanAsunto.length > ASUNTO_MAX_LENGTH) {
    errors.asunto = `El asunto no puede exceder ${ASUNTO_MAX_LENGTH} caracteres`;
  }

  if (!cleanDescripcion) {
    errors.descripcion = 'La descripción es obligatoria y no puede consistir solo de espacios';
  } else if (FORBIDDEN_CONTROL_CHARS.test(cleanDescripcion)) {
    errors.descripcion = 'La descripción contiene caracteres de control no permitidos';
  } else if (cleanDescripcion.length > DESCRIPCION_MAX_LENGTH) {
    errors.descripcion = `La descripción no puede exceder ${DESCRIPCION_MAX_LENGTH} caracteres`;
  }

  return {
    asunto: cleanAsunto,
    descripcion: cleanDescripcion,
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
