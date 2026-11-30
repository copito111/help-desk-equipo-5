import { Router } from 'express';
import { query } from '../db.js';
import { verifyPassword } from '../auth/crypto.js';
import {
  createSession,
  destroySession,
  getCookieOptions,
  getClearCookieOptions,
  SESSION_COOKIE_NAME,
} from '../auth/session.js';
import { loginRateLimiter } from '../middleware/rate-limit.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

/**
 * POST /api/auth/login
 * Inicia sesión con correo y contraseña, estableciendo cookie httpOnly.
 */
authRouter.post('/login', loginRateLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const campos = {};

    if (!email || typeof email !== 'string' || !email.trim()) {
      campos.email = 'El correo electrónico es obligatorio';
    }
    if (!password || typeof password !== 'string') {
      campos.password = 'La contraseña es obligatoria';
    }

    if (Object.keys(campos).length > 0) {
      return res.status(400).json({
        mensaje: 'Datos de inicio de sesión incompletos o inválidos',
        campos,
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const userResult = await query(
      `SELECT id, nombre, email, password_hash, rol
       FROM usuarios
       WHERE LOWER(email) = $1`,
      [cleanEmail]
    );

    if (userResult.rows.length === 0) {
      if (typeof req.recordLoginFailure === 'function') req.recordLoginFailure();
      return res.status(401).json({
        mensaje: 'Credenciales incorrectas',
      });
    }

    const user = userResult.rows[0];
    const passwordMatches = await verifyPassword(password, user.password_hash);

    if (!passwordMatches) {
      if (typeof req.recordLoginFailure === 'function') req.recordLoginFailure();
      return res.status(401).json({
        mensaje: 'Credenciales incorrectas',
      });
    }

    if (typeof req.recordLoginSuccess === 'function') req.recordLoginSuccess();

    const { token } = await createSession(user.id);

    res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());

    return res.status(200).json({
      usuario: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/me
 * Retorna los datos del usuario autenticado en la sesión actual.
 */
authRouter.get('/me', requireAuth, (req, res) => {
  return res.status(200).json({
    usuario: req.usuario,
  });
});

/**
 * POST /api/auth/logout
 * Invalida la sesión actual en la base de datos y elimina la cookie.
 */
authRouter.post('/logout', async (req, res, next) => {
  try {
    if (req.sessionToken) {
      await destroySession(req.sessionToken);
    }

    res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions());

    return res.status(200).json({
      mensaje: 'Sesión cerrada correctamente',
    });
  } catch (error) {
    next(error);
  }
});
