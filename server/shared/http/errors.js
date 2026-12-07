/**
 * Error base de dominio con código de estado HTTP y mapa opcional de errores por campo.
 */
export class AppError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {Record<string, string> | null} [campos]
   */
  constructor(statusCode, message, campos = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    if (campos && typeof campos === 'object') {
      this.campos = campos;
    }
  }
}

export class ValidationError extends AppError {
  constructor(message, campos = null) {
    super(400, message, campos);
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Acceso no autorizado. Debe iniciar sesión.') {
    super(401, message);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Acceso denegado.') {
    super(403, message);
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Recurso no encontrado') {
    super(404, message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Conflicto de estado', campos = null) {
    super(409, message, campos);
    this.name = 'ConflictError';
  }
}
