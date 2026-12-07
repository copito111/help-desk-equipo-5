import { query } from '../../shared/db/pool.js';
import { UnauthorizedError, ValidationError } from '../../shared/http/errors.js';
import { verifyPassword } from './auth.crypto.js';
import { createSession, destroySession } from './auth.session.js';

/**
 * Caso de uso: Autenticar usuario por credenciales y crear sesión persistida (HU-02).
 */
export async function loginWithCredentials({ email, password }) {
  const campos = {};

  if (!email || typeof email !== 'string' || !email.trim()) {
    campos.email = 'El correo electrónico es obligatorio';
  }
  if (!password || typeof password !== 'string') {
    campos.password = 'La contraseña es obligatoria';
  }

  if (Object.keys(campos).length > 0) {
    throw new ValidationError('Datos de inicio de sesión incompletos o inválidos', campos);
  }

  const cleanEmail = email.trim().toLowerCase();
  const userResult = await query(
    `SELECT id, nombre, email, password_hash, rol
     FROM usuarios
     WHERE LOWER(email) = $1`,
    [cleanEmail]
  );

  if (userResult.rows.length === 0) {
    throw new UnauthorizedError('Credenciales incorrectas');
  }

  const user = userResult.rows[0];
  const passwordMatches = await verifyPassword(password, user.password_hash);
  if (!passwordMatches) {
    throw new UnauthorizedError('Credenciales incorrectas');
  }

  const { token } = await createSession(user.id);

  return {
    token,
    usuario: {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
    },
  };
}

/**
 * Caso de uso: Cerrar sesión eliminando el token de la base de datos.
 */
export async function logoutSession(sessionToken) {
  if (sessionToken) {
    await destroySession(sessionToken);
  }
}
