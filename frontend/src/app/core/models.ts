/** Types shared with the REST API (see Swagger at /api-docs). */

export type Role = 'APPLICANT' | 'ADMIN';

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  fullName: string;
}

export const VISA_CATEGORIES = ['TOURISM', 'STUDY', 'WORK', 'BUSINESS', 'OTHER'] as const;
export type VisaCategory = (typeof VISA_CATEGORIES)[number];

export interface Country {
  id: number;
  name: string;
  isoCode: string;
  description: string;
  isActive: boolean;
}

export type CountryInput = Omit<Country, 'id'>;

export interface RequiredDocument {
  id: number;
  name: string;
  description: string | null;
  isMandatory: boolean;
}

export interface RequiredDocumentInput {
  name: string;
  description?: string;
  isMandatory: boolean;
}

export interface VisaType {
  id: number;
  countryId: number;
  category: VisaCategory;
  name: string;
  description: string;
  processingDays: number;
  feeTnd: number;
  requiredDocuments: RequiredDocument[];
}

export interface VisaTypeInput {
  countryId: number;
  category: VisaCategory;
  name: string;
  description: string;
  processingDays: number;
  feeTnd: number;
  requiredDocuments: RequiredDocumentInput[];
}
