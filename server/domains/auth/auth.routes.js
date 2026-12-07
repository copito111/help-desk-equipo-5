import { Router } from 'express';
import {
  getCookieOptions,
  getClearCookieOptions,
  SESSION_COOKIE_NAME,
} from './auth.session.js';
import { loginRateLimiter, registerRateLimiter } from './auth.rate-limit.js';
import { requireAuth } from './auth.middleware.js';
import {
  loginWithCredentials,
  logoutSession,
  registerSolicitanteAccount,
} from './auth.service.js';

export const authRouter = Router();

/**
 * POST /api/auth/register
 * Crea una cuenta nueva de Solicitante en PostgreSQL e inicia sesión con cookie httpOnly.
 */
authRouter.post('/register', registerRateLimiter, async (req, res, next) => {
  try {
    if (typeof req.recordRegisterAttempt === 'function') {
      req.recordRegisterAttempt();
    }

    if (req.sessionToken) {
      await logoutSession(req.sessionToken).catch(() => {});
    }

    const { token, usuario } = await registerSolicitanteAccount(req.body || {});
    res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());
    return res.status(201).json({
      usuario,
      mensaje: 'Cuenta creada correctamente',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/login
 * Inicia sesión con correo y contraseña, estableciendo cookie httpOnly.
 */
authRouter.post('/login', loginRateLimiter, async (req, res, next) => {
  try {
    const { token, usuario } = await loginWithCredentials(req.body || {});

    if (req.sessionToken) {
      await logoutSession(req.sessionToken).catch(() => {});
    }

    if (typeof req.recordLoginSuccess === 'function') {
      req.recordLoginSuccess();
    }

    res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());
    return res.status(200).json({ usuario });
  } catch (error) {
    if (error.statusCode === 401 && typeof req.recordLoginFailure === 'function') {
      req.recordLoginFailure();
    }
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
    await logoutSession(req.sessionToken);
    res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions());

    return res.status(200).json({
      mensaje: 'Sesión cerrada correctamente',
    });
  } catch (error) {
    next(error);
  }
});
