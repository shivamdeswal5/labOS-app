import { api } from '@/config/api-client';
import type { DoctorDetails } from '../referrals.interface';
import type { UpdateDoctorRequest } from './update-doctor.interface';

export const updateDoctor = ({ id, ...details }: UpdateDoctorRequest): Promise<DoctorDetails> =>
  api.patch<DoctorDetails>(`/referrals/doctors/${id}`, details);
