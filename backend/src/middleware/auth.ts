import type { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { HttpError } from '../errors/http-error';
import type { UserRole } from '../types/express';

/**
 * Builds the middleware that requires a valid "Authorization: Bearer <jwt>" header
 * and exposes the caller as req.user.
 * The role comes from the token, so a role change applies once the token expires.
 */
export function createAuthenticate(secret: string): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return next(HttpError.unauthorized());
    }
    try {
      const payload = jwt.verify(header.slice('Bearer '.length), secret);
      if (typeof payload === 'string' || !payload.sub || !isRole(payload.role)) {
        return next(HttpError.unauthorized('Invalid token'));
      }
      req.user = { id: Number(payload.sub), role: payload.role };
      return next();
    } catch {
      return next(HttpError.unauthorized('Invalid or expired token'));
    }
  };
}

/** Allows only the listed roles. Must run after authenticate. */
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(HttpError.unauthorized());
    }
    if (!roles.includes(req.user.role)) {
      return next(HttpError.forbidden());
    }
    return next();
  };
}

function isRole(value: unknown): value is UserRole {
  return value === 'APPLICANT' || value === 'ADMIN';
}
