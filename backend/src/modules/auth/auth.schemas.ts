import { z } from 'zod';

/** bcrypt only uses the first 72 bytes of a password, so we cap the length. */
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must contain at least one letter')
  .regex(/\d/, 'Password must contain at least one digit');

/** Trim and lowercase first, then validate, so " Sara@Example.com " is accepted. */
const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email('A valid email is required'));

export const registerSchema = z.object({
  email,
  password,
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
});

export const loginSchema = z.object({
  email,
  // No complexity rule on login: we only check that something was sent.
  password: z.string().min(1, 'Password is required').max(72),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
