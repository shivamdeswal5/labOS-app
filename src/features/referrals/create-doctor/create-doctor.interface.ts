import type { CommissionType } from '../referrals.interface';

export interface CreateDoctorRequest {
  name: string;
  clinic?: string;
  phone?: string;
  email?: string;
  commissionType: CommissionType;
  commissionValue?: number;
  notes?: string;
}
