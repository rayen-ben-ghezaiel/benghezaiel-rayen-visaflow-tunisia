import { PrismaClient } from '@prisma/client';
import type { UserRole } from '../../types/express';

export interface UserRecord {
  id: number;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
}

export interface NewUser {
  email: string;
  passwordHash: string;
  fullName: string;
}

/**
 * Data access contract needed by the auth service.
 * Depending on an interface (not on Prisma directly) lets us test the auth flow
 * with an in-memory store and keeps database code in one place.
 */
export interface UserStore {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: number): Promise<UserRecord | null>;
  /** Always creates an APPLICANT. Admins are created by the seed script only. */
  create(user: NewUser): Promise<UserRecord>;
}

export class PrismaUserStore implements UserStore {
  constructor(private readonly prisma: PrismaClient) {}

  findByEmail(email: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: number): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  create(user: NewUser): Promise<UserRecord> {
    return this.prisma.user.create({ data: { ...user, role: 'APPLICANT' } });
  }
}
