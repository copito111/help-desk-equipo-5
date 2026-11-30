/**
 * Limitador en memoria de intentos fallidos de autenticación por IP y usuario.
 */
const attempts = new Map();

const WINDOW_MS = 5 * 60 * 1000; // 5 minutos
const MAX_ATTEMPTS = 5;

/**
 * Middleware para limitar intentos excesivos de inicio de sesión.
 */
export function loginRateLimiter(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const email = (req.body?.email || '').trim().toLowerCase();
  const key = `${ip}:${email}`;
  const now = Date.now();

  const record = attempts.get(key);
  if (record) {
    // Si la ventana ya expiró, reiniciamos
    if (now - record.firstAttemptAt > WINDOW_MS) {
      attempts.delete(key);
    } else if (record.count >= MAX_ATTEMPTS) {
      const waitSeconds = Math.ceil((WINDOW_MS - (now - record.firstAttemptAt)) / 1000);
      return res.status(429).json({
        mensaje: `Demasiados intentos fallidos de inicio de sesión. Intente nuevamente en ${waitSeconds} segundos.`,
      });
    }
  }

  // Permite a la ruta registrar fallos o éxitos
  req.recordLoginFailure = () => {
    const current = attempts.get(key);
    if (!current || now - current.firstAttemptAt > WINDOW_MS) {
      attempts.set(key, { count: 1, firstAttemptAt: now });
    } else {
      current.count += 1;
    }
  };

  req.recordLoginSuccess = () => {
    attempts.delete(key);
  };

  next();
}

/**
 * Helper para reiniciar contadores de prueba.
 */
export function resetRateLimits() {
  attempts.clear();
}
