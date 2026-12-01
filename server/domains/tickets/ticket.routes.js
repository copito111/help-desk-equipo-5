import { Router } from 'express';
import { requireAuth, requireRole } from '../auth/auth.middleware.js';
import {
  cancelOpenTicketForSolicitante,
  createTicketForSolicitante,
  getTicketDetailForUser,
  listTicketsForUser,
  resolveAssignedTicketForAgent,
  suggestCategoryForAssignedAgent,
  takeOpenTicketForAgent,
  updateCategoryForAssignedAgent,
  updateOpenTicketForSolicitante,
} from './ticket.service.js';

export const ticketsRouter = Router();

ticketsRouter.use(requireAuth);

ticketsRouter.get('/', async (req, res, next) => {
  try {
    const tickets = await listTicketsForUser(req.usuario, req.query.estado);
    return res.status(200).json({ tickets });
  } catch (error) {
    next(error);
  }
});

ticketsRouter.post('/', async (req, res, next) => {
  try {
    const ticket = await createTicketForSolicitante(req.usuario, req.body);
    return res.status(201).json({ ticket });
  } catch (error) {
    next(error);
  }
});

ticketsRouter.get('/:id', async (req, res, next) => {
  try {
    const detail = await getTicketDetailForUser(req.usuario, req.params.id);
    return res.status(200).json(detail);
  } catch (error) {
    next(error);
  }
});

ticketsRouter.patch('/:id', requireRole('solicitante'), async (req, res, next) => {
  try {
    const ticket = await updateOpenTicketForSolicitante(req.usuario, req.params.id, req.body);
    return res.status(200).json({ ticket });
  } catch (error) {
    next(error);
  }
});

ticketsRouter.delete('/:id', requireRole('solicitante'), async (req, res, next) => {
  try {
    const ticket = await cancelOpenTicketForSolicitante(req.usuario, req.params.id);
    return res.status(200).json({ ticket });
  } catch (error) {
    next(error);
  }
});

ticketsRouter.post('/:id/tomar', requireRole('agente'), async (req, res, next) => {
  try {
    const ticket = await takeOpenTicketForAgent(req.usuario, req.params.id);
    return res.status(200).json({ ticket });
  } catch (error) {
    next(error);
  }
});

ticketsRouter.post('/:id/resolver', requireRole('agente'), async (req, res, next) => {
  try {
    const ticket = await resolveAssignedTicketForAgent(req.usuario, req.params.id);
    return res.status(200).json({ ticket });
  } catch (error) {
    next(error);
  }
});

ticketsRouter.patch('/:id/categoria', requireRole('agente'), async (req, res, next) => {
  try {
    const ticket = await updateCategoryForAssignedAgent(req.usuario, req.params.id, req.body);
    return res.status(200).json({ ticket });
  } catch (error) {
    next(error);
  }
});

ticketsRouter.post('/:id/sugerencia', requireRole('agente'), async (req, res, next) => {
  try {
    const result = await suggestCategoryForAssignedAgent(req.usuario, req.params.id);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});
