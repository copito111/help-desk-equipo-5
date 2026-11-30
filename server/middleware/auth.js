import { validateSession, SESSION_COOKIE_NAME } from '../auth/session.js';

/**
 * Middleware que identifica la sesión activa si existe la cookie correspondiente.
 */
export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (token) {
      const usuario = await validateSession(token);
      if (usuario) {
        req.usuario = usuario;
        req.sessionToken = token;
      }
    }
  } catch (error) {
    // Si hay un error al validar la sesión, simplemente no se autentica
    console.error('Error al verificar sesión:', error);
  }
  next();
}

/**
 * Middleware que exige sesión activa.
 */
export function requireAuth(req, res, next) {
  if (!req.usuario) {
    return res.status(401).json({
      mensaje: 'Acceso no autorizado. Debe iniciar sesión.',
    });
  }
  next();
}

/**
 * Middleware que exige uno de los roles autorizados.
 * @param {string|string[]} roles
 */
export function requireRole(roles) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        mensaje: 'Acceso no autorizado. Debe iniciar sesión.',
      });
    }
    if (!allowed.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: 'Acceso denegado. Permisos insuficientes para esta operación.',
      });
    }
    next();
  };
}
