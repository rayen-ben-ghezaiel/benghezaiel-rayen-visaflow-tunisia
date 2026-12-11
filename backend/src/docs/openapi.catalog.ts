/**
 * OpenAPI fragments for Countries and Visa Types.
 * Merged into the main spec in openapi.ts.
 */
const json = (ref: string) => ({ 'application/json': { schema: { $ref: ref } } });
const jsonArray = (ref: string) => ({ 'application/json': { schema: { type: 'array', items: { $ref: ref } } } });
const error = (description: string) => ({ description, content: json('#/components/schemas/Error') });

const idParam = (what: string) => ({
  name: 'id',
  in: 'path',
  required: true,
  description: `Identifier of the ${what}.`,
  schema: { type: 'integer', minimum: 1, example: 1 },
});

const adminErrors = {
  '401': error('Missing, invalid or expired token.'),
  '403': error('Authenticated, but the role is not ADMIN.'),
};

const VISA_CATEGORIES = ['TOURISM', 'STUDY', 'WORK', 'BUSINESS', 'OTHER'];

export const catalogTags = [
  { name: 'Countries', description: 'Destination countries. Reads are public, writes are admin-only.' },
  { name: 'Visa Types', description: 'Visa types of a country with their document checklist. Reads are public, writes are admin-only.' },
];

export const catalogSchemas = {
  Country: {
    type: 'object',
    properties: {
      id: { type: 'integer', example: 1 },
      name: { type: 'string', example: 'France' },
      isoCode: { type: 'string', example: 'FR' },
      description: { type: 'string', example: 'Demo information only, not official requirements.' },
      isActive: { type: 'boolean', example: true },
    },
  },
  CountryInput: {
    type: 'object',
    required: ['name', 'isoCode', 'description'],
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 80, example: 'France' },
      isoCode: { type: 'string', description: '2 or 3 letters, stored in uppercase.', example: 'FR' },
      description: { type: 'string', maxLength: 2000, example: 'Demo information only.' },
      isActive: { type: 'boolean', default: true },
    },
  },
  RequiredDocument: {
    type: 'object',
    properties: {
      id: { type: 'integer', example: 10 },
      name: { type: 'string', example: 'Valid passport' },
      description: { type: 'string', nullable: true, example: 'Valid for at least 6 months.' },
      isMandatory: { type: 'boolean', example: true },
    },
  },
  RequiredDocumentInput: {
    type: 'object',
    required: ['name'],
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 100, example: 'Valid passport' },
      description: { type: 'string', maxLength: 500, example: 'Valid for at least 6 months.' },
      isMandatory: { type: 'boolean', default: true },
    },
  },
  VisaType: {
    type: 'object',
    properties: {
      id: { type: 'integer', example: 1 },
      countryId: { type: 'integer', example: 1 },
      category: { type: 'string', enum: VISA_CATEGORIES },
      name: { type: 'string', example: 'Short-stay tourist visa' },
      description: { type: 'string' },
      processingDays: { type: 'integer', example: 15 },
      feeTnd: { type: 'number', description: 'Demo fee in Tunisian dinars.', example: 180 },
      requiredDocuments: { type: 'array', items: { $ref: '#/components/schemas/RequiredDocument' } },
    },
  },
  VisaTypeInput: {
    type: 'object',
    required: ['countryId', 'category', 'name', 'description', 'processingDays', 'feeTnd'],
    properties: {
      countryId: { type: 'integer', example: 1 },
      category: { type: 'string', enum: VISA_CATEGORIES },
      name: { type: 'string', minLength: 2, maxLength: 100, example: 'Short-stay tourist visa' },
      description: { type: 'string', maxLength: 2000 },
      processingDays: { type: 'integer', minimum: 1, maximum: 365, example: 15 },
      feeTnd: { type: 'number', minimum: 0, maximum: 100000, example: 180 },
      requiredDocuments: {
        type: 'array',
        maxItems: 30,
        description: 'Complete checklist. On update it REPLACES the existing checklist.',
        items: { $ref: '#/components/schemas/RequiredDocumentInput' },
      },
    },
  },
};

export const catalogPaths = {
  '/api/countries': {
    get: {
      tags: ['Countries'],
      summary: 'List countries',
      description: 'Returns all countries sorted by name, including inactive ones (see the isActive field). Public.',
      responses: {
        '200': { description: 'The list of countries.', content: jsonArray('#/components/schemas/Country') },
      },
    },
    post: {
      tags: ['Countries'],
      summary: 'Create a country',
      description: 'Admin only. Name and ISO code must be unique.',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: json('#/components/schemas/CountryInput') },
      responses: {
        '201': { description: 'Country created.', content: json('#/components/schemas/Country') },
        '400': error('Validation failed.'),
        ...adminErrors,
        '409': error('A country with this name or ISO code already exists.'),
      },
    },
  },
  '/api/countries/{id}': {
    get: {
      tags: ['Countries'],
      summary: 'Get a country',
      description: 'Returns one country. Public.',
      parameters: [idParam('country')],
      responses: {
        '200': { description: 'The country.', content: json('#/components/schemas/Country') },
        '400': error('The id is not a positive integer.'),
        '404': error('Country not found.'),
      },
    },
    put: {
      tags: ['Countries'],
      summary: 'Update a country',
      description: 'Admin only. Replaces all editable fields.',
      security: [{ bearerAuth: [] }],
      parameters: [idParam('country')],
      requestBody: { required: true, content: json('#/components/schemas/CountryInput') },
      responses: {
        '200': { description: 'Country updated.', content: json('#/components/schemas/Country') },
        '400': error('Validation failed or invalid id.'),
        ...adminErrors,
        '404': error('Country not found.'),
        '409': error('Another country already uses this name or ISO code.'),
      },
    },
    delete: {
      tags: ['Countries'],
      summary: 'Delete a country',
      description: 'Admin only. Refused while the country still has visa types.',
      security: [{ bearerAuth: [] }],
      parameters: [idParam('country')],
      responses: {
        '204': { description: 'Country deleted. No content.' },
        '400': error('The id is not a positive integer.'),
        ...adminErrors,
        '404': error('Country not found.'),
        '409': error('The country still has visa types or other linked records.'),
      },
    },
  },
  '/api/visa-types': {
    get: {
      tags: ['Visa Types'],
      summary: 'List visa types',
      description: 'Returns visa types with their document checklist, optionally filtered. Public.',
      parameters: [
        { name: 'countryId', in: 'query', required: false, description: 'Only visa types of this country.', schema: { type: 'integer', minimum: 1 } },
        { name: 'category', in: 'query', required: false, description: 'Only this category.', schema: { type: 'string', enum: VISA_CATEGORIES } },
      ],
      responses: {
        '200': { description: 'The list of visa types.', content: jsonArray('#/components/schemas/VisaType') },
        '400': error('A filter value is invalid.'),
      },
    },
    post: {
      tags: ['Visa Types'],
      summary: 'Create a visa type',
      description: 'Admin only. Creates the visa type and its document checklist together.',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: json('#/components/schemas/VisaTypeInput') },
      responses: {
        '201': { description: 'Visa type created.', content: json('#/components/schemas/VisaType') },
        '400': error('Validation failed, or the country does not exist.'),
        ...adminErrors,
      },
    },
  },
  '/api/visa-types/{id}': {
    get: {
      tags: ['Visa Types'],
      summary: 'Get a visa type',
      description: 'Returns one visa type with its document checklist. Public.',
      parameters: [idParam('visa type')],
      responses: {
        '200': { description: 'The visa type.', content: json('#/components/schemas/VisaType') },
        '400': error('The id is not a positive integer.'),
        '404': error('Visa type not found.'),
      },
    },
    put: {
      tags: ['Visa Types'],
      summary: 'Update a visa type',
      description: 'Admin only. Replaces all fields and the whole document checklist in one operation.',
      security: [{ bearerAuth: [] }],
      parameters: [idParam('visa type')],
      requestBody: { required: true, content: json('#/components/schemas/VisaTypeInput') },
      responses: {
        '200': { description: 'Visa type updated.', content: json('#/components/schemas/VisaType') },
        '400': error('Validation failed, invalid id, or the country does not exist.'),
        ...adminErrors,
        '404': error('Visa type not found.'),
      },
    },
    delete: {
      tags: ['Visa Types'],
      summary: 'Delete a visa type',
      description: 'Admin only. Also deletes its document checklist.',
      security: [{ bearerAuth: [] }],
      parameters: [idParam('visa type')],
      responses: {
        '204': { description: 'Visa type deleted. No content.' },
        '400': error('The id is not a positive integer.'),
        ...adminErrors,
        '404': error('Visa type not found.'),
        '409': error('The visa type is used by existing applications.'),
      },
    },
  },
};
