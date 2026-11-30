import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cookieParserMiddleware } from './middleware/cookies.js';
import { corsAndOriginMiddleware } from './middleware/cors-origin.js';
import { authenticate } from './middleware/auth.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { ticketsRouter } from './routes/tickets.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  // Parsing de JSON en el cuerpo de peticiones
  app.use(express.json());

  // Extracción de cookies httpOnly
  app.use(cookieParserMiddleware);

  // Validación de origen en mutaciones y cabeceras CORS
  app.use(corsAndOriginMiddleware);

  // Autenticación contextual por sesión activa
  app.use(authenticate);

  // Enrutamiento de la API
  app.use('/api', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/tickets', ticketsRouter);

  // Manejador estricto para rutas no encontradas de API (preserva errores JSON)
  app.use('/api', (req, res) => {
    res.status(404).json({
      mensaje: `Ruta de API no encontrada: ${req.method} ${req.originalUrl}`,
    });
  });

  // Servir cliente estático compilado (React) una vez disponible para compartir mismo origen
  const distPath = path.resolve(__dirname, '../dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.use((req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Manejador para rutas no encontradas cuando no hay cliente compilado
    app.use((req, res) => {
      res.status(404).json({
        mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
      });
    });
  }

  // Manejador centralizado de errores con formato uniforme y protección contra fugas
  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    const statusCode = err.status || err.statusCode || 500;
    const isServer5xx = statusCode >= 500;

    // Errores 5xx devuelven mensaje genérico para no exponer detalles internos
    const response = {
      mensaje: isServer5xx
        ? 'Ocurrió un error interno en el servidor'
        : (err.message || 'Error en la solicitud'),
    };

    if (err.campos && typeof err.campos === 'object') {
      response.campos = err.campos;
    }

    if (isServer5xx && process.env.NODE_ENV !== 'test') {
      // Registrar sin imprimir credenciales ni cuerpos sensibles
      console.error(`[Error ${statusCode}] ${req.method} ${req.originalUrl}: ${err.name || 'Error'}`);
    }

    res.status(statusCode).json(response);
  });

  return app;
}

export const app = createApp();
