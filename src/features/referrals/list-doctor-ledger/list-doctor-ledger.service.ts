import { api } from '@/config/api-client';
import type { CommissionLedgerEntry } from '../referrals.interface';

interface DoctorLedgerResponse {
  entries: (Omit<CommissionLedgerEntry, 'amount' | 'status'> & { amount: number | string; status: number | string })[];
}

export async function listDoctorLedger(doctorId: string): Promise<CommissionLedgerEntry[]> {
  const { entries } = await api.get<DoctorLedgerResponse>(`/referrals/commission/doctor/${doctorId}`);
  return entries.map((entry) => ({
    ...entry,
    amount: Number(entry.amount),
    status: entry.status === 1 || entry.status === 'SETTLED' ? ('SETTLED' as const) : ('PENDING' as const),
  }));
}
