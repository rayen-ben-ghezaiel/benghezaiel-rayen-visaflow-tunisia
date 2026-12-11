import { PrismaClient } from '@prisma/client';
import { HttpError } from '../../errors/http-error';
import { hasPrismaCode } from '../common/params';
import type { CountryInput } from './country.schemas';

export interface CountryRecord {
  id: number;
  name: string;
  isoCode: string;
  description: string;
  isActive: boolean;
}

/** Data access contract for countries (implemented with Prisma, faked in checks). */
export interface CountryStore {
  list(): Promise<CountryRecord[]>;
  findById(id: number): Promise<CountryRecord | null>;
  create(input: CountryInput): Promise<CountryRecord>;
  /** Returns null when the country does not exist. */
  update(id: number, input: CountryInput): Promise<CountryRecord | null>;
  countVisaTypes(id: number): Promise<number>;
  delete(id: number): Promise<void>;
}

const DUPLICATE = 'A country with this name or ISO code already exists';

export class PrismaCountryStore implements CountryStore {
  constructor(private readonly prisma: PrismaClient) {}

  list(): Promise<CountryRecord[]> {
    return this.prisma.country.findMany({ orderBy: { name: 'asc' } });
  }

  findById(id: number): Promise<CountryRecord | null> {
    return this.prisma.country.findUnique({ where: { id } });
  }

  async create(input: CountryInput): Promise<CountryRecord> {
    try {
      return await this.prisma.country.create({ data: input });
    } catch (error) {
      if (hasPrismaCode(error, 'P2002')) throw HttpError.conflict(DUPLICATE);
      throw error;
    }
  }

  async update(id: number, input: CountryInput): Promise<CountryRecord | null> {
    try {
      return await this.prisma.country.update({ where: { id }, data: input });
    } catch (error) {
      if (hasPrismaCode(error, 'P2025')) return null;
      if (hasPrismaCode(error, 'P2002')) throw HttpError.conflict(DUPLICATE);
      throw error;
    }
  }

  countVisaTypes(id: number): Promise<number> {
    return this.prisma.visaType.count({ where: { countryId: id } });
  }

  async delete(id: number): Promise<void> {
    try {
      await this.prisma.country.delete({ where: { id } });
    } catch (error) {
      // A foreign key still points at this country (e.g. seeded visa centers).
      if (hasPrismaCode(error, 'P2003')) {
        throw HttpError.conflict('This country is still referenced by other records and cannot be deleted');
      }
      throw error;
    }
  }
}
