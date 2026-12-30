import type { SexEnum } from '../patients.interface';

/** What is left out stays as it is; null takes it away. */
export interface UpdatePatientRequest {
  name?: string;
  sex?: SexEnum;
  phone?: string | null;
  /** "38 YRS". Used only when the date of birth is not sent. */
  age?: string;
  dateOfBirth?: string;
  address?: string | null;
}
