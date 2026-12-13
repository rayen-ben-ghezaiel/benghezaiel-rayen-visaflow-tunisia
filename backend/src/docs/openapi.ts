import { catalogPaths, catalogSchemas, catalogTags } from './openapi.catalog';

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
  tags: [
    { name: 'System', description: 'Service health and diagnostics' },
    { name: 'Auth', description: 'Registration, login and current user' },
    ...catalogTags,
  ],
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
      ...catalogSchemas,
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          email: { type: 'string', format: 'email', example: 'sara@example.com' },
          fullName: { type: 'string', example: 'Sara Ben Ali' },
          role: { type: 'string', enum: ['APPLICANT', 'ADMIN'] },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['email', 'password', 'fullName'],
        properties: {
          email: { type: 'string', format: 'email', example: 'sara@example.com' },
          password: {
            type: 'string',
            minLength: 8,
            maxLength: 72,
            description: 'At least 8 characters, with at least one letter and one digit.',
            example: 'Passw0rdOk',
          },
          fullName: { type: 'string', minLength: 2, maxLength: 100, example: 'Sara Ben Ali' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'sara@example.com' },
          password: { type: 'string', example: 'Passw0rdOk' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          token: { type: 'string', description: 'JWT to send as "Authorization: Bearer <token>".' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
    },
  },
  paths: {
    ...catalogPaths,
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Create an applicant account',
        description:
          'Creates a new account with the APPLICANT role and returns a JWT. Admin accounts cannot be created here.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: {
          '201': {
            description: 'Account created.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } },
          },
          '400': {
            description: 'Validation failed (invalid email, weak password, missing field).',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          '409': {
            description: 'An account with this email already exists.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in',
        description: 'Checks the credentials and returns a JWT. The error message is the same for an unknown email and a wrong password.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          '200': {
            description: 'Login successful.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } },
          },
          '400': {
            description: 'Validation failed (invalid email or missing password).',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          '401': {
            description: 'Invalid email or password.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get the current user',
        description: 'Returns the profile of the user identified by the JWT.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'The current user.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } },
          },
          '401': {
            description: 'Missing, invalid or expired token, or the account no longer exists.',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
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
