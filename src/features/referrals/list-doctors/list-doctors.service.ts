import { api } from '@/config/api-client';
import type { ReferringDoctor } from '../referrals.interface';

export async function listDoctors(): Promise<ReferringDoctor[]> {
  const doctors = await api.get<ReferringDoctor[]>('/referrals/doctors');
  // Postgres decimals and counts arrive as text.
  return doctors.map((doctor) => ({
    ...doctor,
    commissionValue: Number(doctor.commissionValue) || 0,
    pendingAmount: Number(doctor.pendingAmount) || 0,
    settledAmount: Number(doctor.settledAmount) || 0,
    activeCasesCount: Number(doctor.activeCasesCount) || 0,
  }));
}
