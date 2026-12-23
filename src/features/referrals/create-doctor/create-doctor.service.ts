import { api } from '@/config/api-client';
import type { ReferringDoctor } from '../referrals.interface';
import type { CreateDoctorRequest } from './create-doctor.interface';

export const createDoctor = (request: CreateDoctorRequest): Promise<ReferringDoctor> =>
  api.post<ReferringDoctor>('/referrals/doctors', request);
