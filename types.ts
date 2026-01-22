
export enum UserRole {
  ADMIN = 'ADMIN',
  MATERNAL = 'MATERNAL'
}

export enum BeneficiaryType {
  MOTHER = 'MOTHER',
  CHILD = 'CHILD'
}

export interface ImmunizationRecord {
  id: string;
  vaccineName: string;
  dueDate: string;
  status: 'PENDING' | 'COMPLETED' | 'OVERDUE';
  administeredDate?: string;
}

export interface HealthMetric {
  date: string;
  weight: number;
  height?: number;
  hemoglobin?: number;
}

export interface Beneficiary {
  id: string;
  name: string;
  type: BeneficiaryType;
  age: number;
  lastPeriodDate?: string; // for mothers
  birthDate: string;
  location: string;
  schemes: string[];
  metrics: HealthMetric[];
  immunizations: ImmunizationRecord[];
}

export interface GovernmentScheme {
  id: string;
  name: string;
  description: string;
  eligibility: string;
  benefits: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  beneficiaryId?: string; // Link to beneficiary data if role is MATERNAL
}
