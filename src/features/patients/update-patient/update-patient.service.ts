import { api } from '@/config/api-client';
import type { Patient } from '../patients.interface';
import type { UpdatePatientRequest } from './update-patient.interface';

export const updatePatient = (patientId: string, changes: UpdatePatientRequest): Promise<Patient> =>
  api.patch<Patient>(`/patients/${patientId}`, changes);
