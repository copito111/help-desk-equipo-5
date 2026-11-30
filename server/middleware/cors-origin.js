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

export function corsAndOriginMiddleware(req, res, next) {
  res.setHeader('Vary', 'Origin');

  const origin = req.headers.origin;
  const configuredOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:5173';

  const isAllowedOrigin = (testOrigin) => {
    if (!testOrigin) return true;
    if (testOrigin === configuredOrigin) return true;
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
      // Bloquear mutaciones si el navegador envió un Origin no autorizado
      const mutationMethods = ['POST', 'PATCH', 'DELETE', 'PUT'];
      if (mutationMethods.includes(req.method.toUpperCase())) {
        return res.status(403).json({
          mensaje: 'Origen de petición no permitido',
        });
      }
    }
  }

  // Responder preflight OPTIONS
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  next();
}
