'use client';

import { useQuery } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { getFinancialSummary } from './get-financial-summary.service';

/** Totals since the 1st of the current month in India. */
export function useGetFinancialSummary() {
  const month = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7);
  const startDate = `${month}-01T00:00:00+05:30`;
  return useQuery({
    queryKey: billingQueryKeys.financialSummary(startDate),
    queryFn: () => getFinancialSummary(startDate),
    staleTime: 30 * 1000,
  });
}
