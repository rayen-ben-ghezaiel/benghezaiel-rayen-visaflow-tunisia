import { z } from 'zod';

export const countryInputSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  isoCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2,3}$/, 'ISO code must be 2 or 3 letters (e.g. FR, DEU)'),
  description: z.string().trim().min(1, 'Description is required').max(2000),
  isActive: z.boolean().default(true),
});

export type CountryInput = z.infer<typeof countryInputSchema>;
