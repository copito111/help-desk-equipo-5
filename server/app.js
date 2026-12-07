import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cookieParserMiddleware } from './shared/http/cookies.js';
import { corsAndOriginMiddleware } from './shared/http/cors-origin.js';
import { authenticate } from './domains/auth/auth.middleware.js';
import { healthRouter } from './domains/health/health.routes.js';
import { authRouter } from './domains/auth/auth.routes.js';
import { ticketsRouter } from './domains/tickets/ticket.routes.js';
import { aiRouter } from './domains/ai/ai.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (process.env.VERCEL || process.env.TRUST_PROXY === 'true') {
    app.set('trust proxy', 1);
  }

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json());
  app.use(cookieParserMiddleware);
  app.use(corsAndOriginMiddleware);
  app.use(authenticate);

  // Montaje de rutas agrupadas por dominio
  app.use('/api', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/tickets', ticketsRouter);
  app.use('/api/ai', aiRouter);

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

    const response = {
      mensaje: isServer5xx
        ? 'Ocurrió un error interno en el servidor'
        : (err.message || 'Error en la solicitud'),
    };

    if (err.campos && typeof err.campos === 'object') {
      response.campos = err.campos;
    }

    if (isServer5xx && process.env.NODE_ENV !== 'test') {
      console.error(`[Error ${statusCode}] ${req.method} ${req.originalUrl}: ${err.name || 'Error'}`);
    }

    res.status(statusCode).json(response);
  });

  return app;
}

export const app = createApp();
