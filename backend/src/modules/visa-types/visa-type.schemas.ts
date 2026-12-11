import { z } from 'zod';

export const VISA_CATEGORIES = ['TOURISM', 'STUDY', 'WORK', 'BUSINESS', 'OTHER'] as const;

const requiredDocumentSchema = z.object({
  name: z.string().trim().min(2, 'Document name must be at least 2 characters').max(100),
  description: z.string().trim().max(500).optional(),
  isMandatory: z.boolean().default(true),
});

export const visaTypeInputSchema = z.object({
  countryId: z.number().int().positive(),
  category: z.enum(VISA_CATEGORIES),
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  description: z.string().trim().min(1, 'Description is required').max(2000),
  processingDays: z.number().int().min(1).max(365),
  feeTnd: z.number().min(0).max(100000),
  /** Full checklist. On update it replaces the existing list. */
  requiredDocuments: z.array(requiredDocumentSchema).max(30).default([]),
});

export const visaTypeQuerySchema = z.object({
  countryId: z.coerce.number().int().positive().optional(),
  category: z.enum(VISA_CATEGORIES).optional(),
});

export type VisaTypeInput = z.infer<typeof visaTypeInputSchema>;
export type VisaTypeQuery = z.infer<typeof visaTypeQuerySchema>;
export type RequiredDocumentInput = z.infer<typeof requiredDocumentSchema>;
