/**
 * OpenAPI 3.0 specification served by Swagger UI at /api-docs.
 * Each endpoint documents: description, parameters, request body, response codes.
 * New endpoints are added to `paths` as each module is built.
 */
export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'VisaFlow Tunisia API',
    version: '0.1.0',
    description:
      'REST API of VisaFlow Tunisia, an UNOFFICIAL organizational platform for visa preparation. ' +
      'It is not an embassy or a visa center. Appointment slots are managed internally or labeled as simulated data.',
  },
  servers: [{ url: '/', description: 'Current server' }],
  tags: [{ name: 'System', description: 'Service health and diagnostics' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', example: 'Resource not found' },
          details: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        description: 'Returns the service status. It does not require authentication and does not query the database.',
        responses: {
          '200': {
            description: 'The API is running.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    service: { type: 'string', example: 'visaflow-api' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} as const;
