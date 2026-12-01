import { Router } from 'express';
import { requireAuth, requireRole } from '../auth/auth.middleware.js';
import { ValidationError } from '../../shared/http/errors.js';
import {
  clearStoredGeminiKey,
  getPublicAiConfig,
  getResolvedAiRuntime,
  saveAiConfig,
} from './ai.config.js';
import {
  listGeminiModels,
  verifyGeminiConnection,
} from './ai.gemini-provider.js';
import { askTicketAssistant } from './ai.assistant.js';

export const aiRouter = Router();

aiRouter.use(requireAuth);

aiRouter.get('/config', async (req, res, next) => {
  try {
    const config = await getPublicAiConfig();
    return res.status(200).json({ config });
  } catch (error) {
    next(error);
  }
});

aiRouter.put('/config', requireRole('agente'), async (req, res, next) => {
  try {
    const config = await saveAiConfig(req.usuario.id, req.body || {});
    return res.status(200).json({
      config,
      mensaje: 'Configuración de IA actualizada correctamente',
    });
  } catch (error) {
    next(error);
  }
});

aiRouter.delete('/config/key', requireRole('agente'), async (req, res, next) => {
  try {
    const config = await clearStoredGeminiKey(req.usuario.id);
    return res.status(200).json({
      config,
      mensaje: 'API Key eliminada correctamente',
    });
  } catch (error) {
    next(error);
  }
});

aiRouter.post('/config/models', requireRole('agente'), async (req, res, next) => {
  try {
    const runtime = await getResolvedAiRuntime();
    const candidateKey =
      req.body?.apiKey && String(req.body.apiKey).trim()
        ? String(req.body.apiKey).trim()
        : runtime.apiKey;
    const freeTierOnly = req.body?.freeTierOnly !== false;

    if (!candidateKey) {
      throw new ValidationError('Debe ingresar o guardar una API Key de Gemini para consultar modelos.', {
        apiKey: 'Ingrese una API Key de Gemini antes de consultar los modelos.',
      });
    }

    const result = await listGeminiModels({
      apiKey: candidateKey,
      freeTierOnly,
    });
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

aiRouter.post('/config/test', requireRole('agente'), async (req, res, next) => {
  try {
    const runtime = await getResolvedAiRuntime();
    const candidateKey =
      req.body?.apiKey && String(req.body.apiKey).trim()
        ? String(req.body.apiKey).trim()
        : runtime.apiKey;
    const candidateModel =
      req.body?.model && String(req.body.model).trim()
        ? String(req.body.model).trim()
        : runtime.model;

    if (!candidateKey) {
      throw new ValidationError('Debe ingresar o guardar una API Key de Gemini para probar la conexión.', {
        apiKey: 'Ingrese una API Key de Gemini antes de probar.',
      });
    }

    const result = await verifyGeminiConnection({
      apiKey: candidateKey,
      model: candidateModel,
    });

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

aiRouter.post('/assistant', async (req, res, next) => {
  try {
    const result = await askTicketAssistant({
      message: req.body?.message,
      context: req.body?.context,
      useGemini: req.body?.useGemini === true,
      includeTicketContext: req.body?.includeTicketContext === true,
      usuario: req.usuario,
    });
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});
