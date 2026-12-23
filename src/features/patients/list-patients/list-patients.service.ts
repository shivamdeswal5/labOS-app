import { api } from '@/config/api-client';
import type { Patient } from '../patients.interface';

/** `search` matches name, phone or patient number. */
export const listPatients = (search?: string): Promise<Patient[]> =>
  api.get<Patient[]>('/patients', { params: { search: search || undefined } });
