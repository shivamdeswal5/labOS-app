import { api } from '@/config/api-client';
import type { Patient } from '../patients.interface';

export const getPatient = (patientId: string): Promise<Patient> => api.get<Patient>(`/patients/${patientId}`);
