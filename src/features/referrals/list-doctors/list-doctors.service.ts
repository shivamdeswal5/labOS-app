import { api } from '@/config/api-client';
import type { ReferringDoctor } from '../referrals.interface';

/** Every doctor, by name. */
export const listDoctors = (): Promise<ReferringDoctor[]> => api.get<ReferringDoctor[]>('/referrals/doctors');
