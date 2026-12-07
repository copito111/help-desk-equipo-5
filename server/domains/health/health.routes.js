import { Router } from 'express';
import { query } from '../../shared/db/pool.js';

export const healthRouter = Router();

healthRouter.get('/health', async (req, res) => {
  try {
    await query('SELECT 1');
    return res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
      status: 'error',
      mensaje: 'Base de datos no disponible',
    });
  }
});
