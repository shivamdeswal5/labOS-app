export type SexEnum = 'MALE' | 'FEMALE' | 'OTHER';

export interface Patient {
  id: string;
  patientNumber: string;
  name: string;
  age?: string | null;
  dateOfBirth?: string | null;
  sex?: SexEnum;
  phone?: string | null;
  address?: string | null;
  createdAt: string;
}
