export type SexEnum = 'MALE' | 'FEMALE' | 'OTHER';

/** Worked out by the backend from the date of birth: today's age, or on a report the age when the sample was taken. */
export interface PatientAge {
  years: number;
  months: number;
  days: number;
  /** As printed: "5 months". */
  label: string;
}

export interface Patient {
  id: string;
  patientNumber: string;
  name: string;
  age?: PatientAge | null;
  dateOfBirth?: string | null;
  /** True when only an age was given at registration. */
  isBirthDateEstimated?: boolean;
  sex?: SexEnum;
  phone?: string | null;
  address?: string | null;
  createdAt: string;
}

/** GET /patients: a patient in the list. */
export interface ListedPatient extends Patient {
  /** Null: no sample was registered yet. */
  lastVisitAt: string | null;
}
