export type UserRole = 'APPLICANT' | 'ADMIN';

export interface AuthUser {
  id: number;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      /** Set by the authenticate middleware when a valid JWT is present. */
      user?: AuthUser;
    }
  }
}
