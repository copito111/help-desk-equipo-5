/**
 * Limitador en memoria de intentos fallidos de autenticación por IP y usuario.
 */
const attempts = new Map();
const registerAttempts = new Map();

const WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const REGISTER_WINDOW_MS = 15 * 60 * 1000;
const REGISTER_MAX_ATTEMPTS = 10;
const MAX_TRACKED_KEYS = 2000;

function pruneMap(map, windowMs, now) {
  if (map.size < MAX_TRACKED_KEYS) return;
  for (const [k, rec] of map.entries()) {
    if (now - rec.firstAttemptAt > windowMs) {
      map.delete(k);
    }
  }
  while (map.size >= MAX_TRACKED_KEYS) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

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
    if (now - record.firstAttemptAt > WINDOW_MS) {
      attempts.delete(key);
    } else if (record.count >= MAX_ATTEMPTS) {
      const waitSeconds = Math.ceil((WINDOW_MS - (now - record.firstAttemptAt)) / 1000);
      res.set('Retry-After', String(waitSeconds));
      return res.status(429).json({
        mensaje: `Demasiados intentos fallidos de inicio de sesión. Intente nuevamente en ${waitSeconds} segundos.`,
      });
    }
  }

  req.recordLoginFailure = () => {
    const current = attempts.get(key);
    if (!current || now - current.firstAttemptAt > WINDOW_MS) {
      pruneMap(attempts, WINDOW_MS, now);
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
 * Middleware para limitar registros excesivos desde la misma dirección IP.
 */
export function registerRateLimiter(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = registerAttempts.get(ip);

  if (record) {
    if (now - record.firstAttemptAt > REGISTER_WINDOW_MS) {
      registerAttempts.delete(ip);
    } else if (record.count >= REGISTER_MAX_ATTEMPTS) {
      const waitSeconds = Math.ceil((REGISTER_WINDOW_MS - (now - record.firstAttemptAt)) / 1000);
      res.set('Retry-After', String(waitSeconds));
      return res.status(429).json({
        mensaje: `Demasiados intentos de registro desde esta red. Intente nuevamente en ${waitSeconds} segundos.`,
      });
    }
  }

  req.recordRegisterAttempt = () => {
    const current = registerAttempts.get(ip);
    if (!current || now - current.firstAttemptAt > REGISTER_WINDOW_MS) {
      pruneMap(registerAttempts, REGISTER_WINDOW_MS, now);
      registerAttempts.set(ip, { count: 1, firstAttemptAt: now });
    } else {
      current.count += 1;
    }
  };

  next();
}

/**
 * Helper para reiniciar contadores de prueba.
 */
export function resetRateLimits() {
  attempts.clear();
  registerAttempts.clear();
}
