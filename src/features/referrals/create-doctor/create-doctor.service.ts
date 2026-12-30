import { api } from '@/config/api-client';
import type { DoctorDetails } from '../referrals.interface';
import type { CreateDoctorRequest } from './create-doctor.interface';

export const createDoctor = (request: CreateDoctorRequest): Promise<DoctorDetails> => api.post<DoctorDetails>('/referrals/doctors', request);
