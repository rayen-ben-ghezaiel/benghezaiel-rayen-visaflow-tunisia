import { HttpError } from '../../errors/http-error';

/** Parses a numeric id from a URL path parameter. Rejects 0, negatives, decimals and text. */
export function parseId(value: unknown): number {
  const id = typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isInteger(id) || id <= 0) {
    throw HttpError.badRequest('Invalid id');
  }
  return id;
}

/** True when a Prisma error carries the given code (P2002 = unique, P2003 = foreign key, P2025 = not found). */
export function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === code;
}
