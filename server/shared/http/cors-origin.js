/**
 * Middleware para validar el origen en mutaciones enviadas por navegadores
 * y permitir clientes locales (Postman, scripts, curl, tests) que omiten Origin.
 */
const EXPLICIT_DEV_ORIGINS = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

function getVercelSameOrigins(req) {
  if (!process.env.VERCEL) return [];
  const origins = [];
  const forwardedHost = (req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (forwardedHost) {
    origins.push(`https://${forwardedHost}`);
  }
  if (process.env.VERCEL_URL) {
    origins.push(`https://${process.env.VERCEL_URL.trim()}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`);
  }
  return origins;
}

export function corsAndOriginMiddleware(req, res, next) {
  res.setHeader('Vary', 'Origin');

  const origin = req.headers.origin;
  const configuredOrigin = (process.env.ALLOWED_ORIGIN || '').trim() || 'http://localhost:5173';
  const vercelSameOrigins = getVercelSameOrigins(req);

  const isAllowedOrigin = (testOrigin) => {
    if (!testOrigin) return true;
    if (testOrigin === configuredOrigin) return true;
    if (vercelSameOrigins.includes(testOrigin)) return true;
    if (process.env.NODE_ENV !== 'production') {
      return EXPLICIT_DEV_ORIGINS.includes(testOrigin);
    }
    return false;
  };

  if (origin) {
    if (isAllowedOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader(
        'Access-Control-Allow-Methods',
        'GET, POST, PATCH, DELETE, OPTIONS'
      );
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization'
      );
    } else {
      const mutationMethods = ['POST', 'PATCH', 'DELETE', 'PUT'];
      if (mutationMethods.includes(req.method.toUpperCase())) {
        return res.status(403).json({
          mensaje: 'Origen de petición no permitido',
        });
      }
    }
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  next();
}
