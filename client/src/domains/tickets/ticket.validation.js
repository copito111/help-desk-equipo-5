export function validateTicketFields({ asunto, descripcion }) {
  const errors = {};
  const cleanAsunto = typeof asunto === 'string' ? asunto.trim() : '';
  const cleanDescripcion = typeof descripcion === 'string' ? descripcion.trim() : '';

  if (!cleanAsunto) {
    errors.asunto = 'El asunto es obligatorio y no puede consistir solo de espacios';
  } else if (cleanAsunto.length > 120) {
    errors.asunto = 'El asunto no puede exceder 120 caracteres';
  }

  if (!cleanDescripcion) {
    errors.descripcion = 'La descripción es obligatoria y no puede consistir solo de espacios';
  } else if (cleanDescripcion.length > 2000) {
    errors.descripcion = 'La descripción no puede exceder 2000 caracteres';
  }

  return {
    asunto: cleanAsunto,
    descripcion: cleanDescripcion,
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
