import { api } from '@/config/api-client';
import type { LabCommissionSummary } from './get-commission-summary.interface';

export async function getCommissionSummary(): Promise<LabCommissionSummary> {
  const summary = await api.get<Record<keyof LabCommissionSummary, number | string>>('/referrals/commission/summary');
  // Postgres sums and counts arrive as text.
  return {
    totalPending: Number(summary.totalPending),
    totalSettled: Number(summary.totalSettled),
    doctorCount: Number(summary.doctorCount),
  };
}
