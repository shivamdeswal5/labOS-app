import type { SexEnum } from '../patients.interface';

export interface CreatePatientRequest {
  patientNumber?: string;
  name: string;
  /** "5 MOS". Used only when the date of birth is not known. */
  age?: string | null;
  dateOfBirth?: string | null;
  sex?: SexEnum;
  phone?: string | null;
  address?: string | null;
}
