import { api } from '@/config/api-client';
import type { Patient } from '../patients.interface';
import type { CreatePatientRequest } from './create-patient.interface';

export const createPatient = (patient: CreatePatientRequest): Promise<Patient> => api.post<Patient>('/patients', patient);
