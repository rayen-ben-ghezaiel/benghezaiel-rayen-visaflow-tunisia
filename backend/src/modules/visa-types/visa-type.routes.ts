import { Router, type RequestHandler } from 'express';
import { requireRole } from '../../middleware/auth';
import { parseId } from '../common/params';
import { visaTypeInputSchema, visaTypeQuerySchema } from './visa-type.schemas';
import type { VisaTypeService } from './visa-type.service';

/** Reads are public. Writes require an authenticated ADMIN. */
export function createVisaTypeRouter(service: VisaTypeService, authenticate: RequestHandler): Router {
  const router = Router();
  const adminOnly = [authenticate, requireRole('ADMIN')];

  router.get('/', async (req, res) => {
    res.json(await service.list(visaTypeQuerySchema.parse(req.query)));
  });

  router.get('/:id', async (req, res) => {
    res.json(await service.get(parseId(req.params.id)));
  });

  router.post('/', ...adminOnly, async (req, res) => {
    res.status(201).json(await service.create(visaTypeInputSchema.parse(req.body)));
  });

  router.put('/:id', ...adminOnly, async (req, res) => {
    res.json(await service.update(parseId(req.params.id), visaTypeInputSchema.parse(req.body)));
  });

  router.delete('/:id', ...adminOnly, async (req, res) => {
    await service.remove(parseId(req.params.id));
    res.status(204).end();
  });

  return router;
}
