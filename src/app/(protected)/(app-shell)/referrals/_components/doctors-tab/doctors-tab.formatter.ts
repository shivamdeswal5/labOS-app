import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import { formatCurrency } from '@/lib/formatters';

export function describeCommission({ commissionType, commissionValue }: ReferringDoctor): string {
  if (commissionType === 'PERCENTAGE') return `${commissionValue}% of the bill`;
  if (commissionType === 'FLAT') return `${formatCurrency(commissionValue)} per report`;
  return 'No commission';
}
