import express, { type NextFunction, type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from './docs/openapi';

/**
 * Builds the Express application.
 * It is separated from server.ts so that tests can import the app without opening a port.
 */
export function createApp() {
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

  // 404 for unknown routes
  app.use((_req, res) => {
    res.status(404).json({ message: 'Resource not found' });
  });

  // Centralized error handler (Express recognizes it by its 4 arguments)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
}
