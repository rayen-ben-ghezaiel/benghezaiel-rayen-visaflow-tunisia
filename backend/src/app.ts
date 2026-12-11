import express, { type NextFunction, type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { ZodError } from 'zod';
import { openApiSpec } from './docs/openapi';
import { HttpError } from './errors/http-error';
import { createAuthenticate } from './middleware/auth';
import { AuthService, type JwtConfig } from './modules/auth/auth.service';
import { createAuthRouter } from './modules/auth/auth.routes';
import type { UserStore } from './modules/auth/user.store';
import { CountryService } from './modules/countries/country.service';
import { createCountryRouter } from './modules/countries/country.routes';
import type { CountryStore } from './modules/countries/country.store';
import { VisaTypeService } from './modules/visa-types/visa-type.service';
import { createVisaTypeRouter } from './modules/visa-types/visa-type.routes';
import type { VisaTypeStore } from './modules/visa-types/visa-type.store';

export interface AppDependencies {
  userStore: UserStore;
  countryStore: CountryStore;
  visaTypeStore: VisaTypeStore;
  jwt: JwtConfig;
}

/**
 * Builds the Express application from its dependencies.
 * It is separated from server.ts so tests can inject fakes and never open a port.
 */
export function createApp(deps: AppDependencies) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  // Swagger UI (required by the course): http://localhost:5000/api-docs
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec as object));
  app.get('/api-docs.json', (_req, res) => {
    res.json(openApiSpec);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'visaflow-api', timestamp: new Date().toISOString() });
  });

  const authenticate = createAuthenticate(deps.jwt.secret);
  const authService = new AuthService(deps.userStore, deps.jwt);
  app.use('/api/auth', createAuthRouter(authService, authenticate));
  app.use('/api/countries', createCountryRouter(new CountryService(deps.countryStore), authenticate));
  app.use(
    '/api/visa-types',
    createVisaTypeRouter(new VisaTypeService(deps.visaTypeStore, deps.countryStore), authenticate),
  );

  // 404 for unknown routes
  app.use((_req, res) => {
    res.status(404).json({ message: 'Resource not found' });
  });

  // Centralized error handler (Express recognizes it by its 4 arguments)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ message: err.message, details: err.details });
      return;
    }
    if (err instanceof ZodError) {
      res.status(400).json({
        message: 'Validation failed',
        details: err.issues.map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`),
      });
      return;
    }
    // Malformed JSON and other client errors raised by the body parser
    const status = (err as { status?: number }).status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      res.status(status).json({ message: 'Invalid request' });
      return;
    }
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
}
