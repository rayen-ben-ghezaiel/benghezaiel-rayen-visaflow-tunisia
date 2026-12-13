import { Router, type RequestHandler } from 'express';
import { loginSchema, registerSchema } from './auth.schemas';
import type { AuthService } from './auth.service';

export function createAuthRouter(service: AuthService, authenticate: RequestHandler): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    const input = registerSchema.parse(req.body);
    res.status(201).json(await service.register(input));
  });

  router.post('/login', async (req, res) => {
    const input = loginSchema.parse(req.body);
    res.json(await service.login(input));
  });

  router.get('/me', authenticate, async (req, res) => {
    res.json(await service.getProfile(req.user!.id));
  });

  return router;
}
