import type { SexEnum } from '../patients.interface';

export interface CreatePatientRequest {
  patientNumber?: string;
  name: string;
  age?: string | null;
  dateOfBirth?: string | null;
  sex?: SexEnum;
  phone?: string | null;
  address?: string | null;
}
