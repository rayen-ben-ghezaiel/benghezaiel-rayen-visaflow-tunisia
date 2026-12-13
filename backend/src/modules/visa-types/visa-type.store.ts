import { PrismaClient } from '@prisma/client';
import { HttpError } from '../../errors/http-error';
import { hasPrismaCode } from '../common/params';
import type { VisaTypeInput, VisaTypeQuery } from './visa-type.schemas';

export interface RequiredDocumentRecord {
  id: number;
  name: string;
  description: string | null;
  isMandatory: boolean;
}

export interface VisaTypeRecord {
  id: number;
  countryId: number;
  category: string;
  name: string;
  description: string;
  processingDays: number;
  feeTnd: number;
  requiredDocuments: RequiredDocumentRecord[];
}

/** Data access contract for visa types and their checklist. */
export interface VisaTypeStore {
  list(query: VisaTypeQuery): Promise<VisaTypeRecord[]>;
  findById(id: number): Promise<VisaTypeRecord | null>;
  create(input: VisaTypeInput): Promise<VisaTypeRecord>;
  /** Replaces the checklist as well. Returns null when the visa type does not exist. */
  update(id: number, input: VisaTypeInput): Promise<VisaTypeRecord | null>;
  delete(id: number): Promise<void>;
}

const withDocuments = { requiredDocuments: { orderBy: { id: 'asc' as const } } };

/** Prisma returns DECIMAL columns as Decimal objects; the API exposes plain numbers. */
function toRecord(row: any): VisaTypeRecord {
  return { ...row, feeTnd: Number(row.feeTnd) };
}

function documentsData(input: VisaTypeInput) {
  return input.requiredDocuments.map((doc) => ({
    name: doc.name,
    description: doc.description ?? null,
    isMandatory: doc.isMandatory,
  }));
}

export class PrismaVisaTypeStore implements VisaTypeStore {
  constructor(private readonly prisma: PrismaClient) {}

  async list(query: VisaTypeQuery): Promise<VisaTypeRecord[]> {
    const rows = await this.prisma.visaType.findMany({
      where: { countryId: query.countryId, category: query.category },
      include: withDocuments,
      orderBy: [{ countryId: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toRecord);
  }

  async findById(id: number): Promise<VisaTypeRecord | null> {
    const row = await this.prisma.visaType.findUnique({ where: { id }, include: withDocuments });
    return row ? toRecord(row) : null;
  }

  async create(input: VisaTypeInput): Promise<VisaTypeRecord> {
    const { requiredDocuments: _docs, ...fields } = input;
    const row = await this.prisma.visaType.create({
      data: { ...fields, requiredDocuments: { create: documentsData(input) } },
      include: withDocuments,
    });
    return toRecord(row);
  }

  async update(id: number, input: VisaTypeInput): Promise<VisaTypeRecord | null> {
    const { requiredDocuments: _docs, ...fields } = input;
    try {
      // One nested write = one atomic operation: fields and checklist change together.
      const row = await this.prisma.visaType.update({
        where: { id },
        data: { ...fields, requiredDocuments: { deleteMany: {}, create: documentsData(input) } },
        include: withDocuments,
      });
      return toRecord(row);
    } catch (error) {
      if (hasPrismaCode(error, 'P2025')) return null;
      throw error;
    }
  }

  async delete(id: number): Promise<void> {
    try {
      await this.prisma.visaType.delete({ where: { id } });
    } catch (error) {
      if (hasPrismaCode(error, 'P2003')) {
        throw HttpError.conflict('This visa type is used by existing applications and cannot be deleted');
      }
      throw error;
    }
  }
}
