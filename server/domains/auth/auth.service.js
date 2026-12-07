import { query, withTransaction } from '../../shared/db/pool.js';
import {
  ConflictError,
  UnauthorizedError,
  ValidationError,
} from '../../shared/http/errors.js';
import { hashPassword, verifyPassword } from './auth.crypto.js';
import { createSession, destroySession } from './auth.session.js';
import { validateRegisterPayload } from './auth.validators.js';

/**
 * Caso de uso: Registrar una nueva cuenta pública con rol 'solicitante' e iniciar sesión atómicamente.
 * Nunca acepta rol enviado por el cliente para evitar escalada de privilegios.
 */
export async function registerSolicitanteAccount(body = {}) {
  const { nombre, email, password } = validateRegisterPayload(body);

  const existing = await query(
    `SELECT id FROM usuarios WHERE LOWER(email) = $1`,
    [email]
  );
  if (existing.rows.length > 0) {
    throw new ConflictError('Ya existe una cuenta registrada con ese correo electrónico.', {
      email: 'Este correo electrónico ya está registrado.',
    });
  }

  const passwordHash = await hashPassword(password);

  try {
    return await withTransaction(async (client) => {
      const inserted = await client.query(
        `INSERT INTO usuarios (nombre, email, password_hash, rol)
         VALUES ($1, $2, $3, 'solicitante')
         RETURNING id, nombre, email, rol`,
        [nombre, email, passwordHash]
      );
      const user = inserted.rows[0];
      const { token } = await createSession(user.id, client);

      return {
        token,
        usuario: {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          rol: user.rol,
        },
      };
    });
  } catch (error) {
    if (error?.code === '23505' && (!error?.constraint || error.constraint.includes('email'))) {
      throw new ConflictError('Ya existe una cuenta registrada con ese correo electrónico.', {
        email: 'Este correo electrónico ya está registrado.',
      });
    }
    throw error;
  }
}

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
