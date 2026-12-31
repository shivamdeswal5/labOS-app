'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { referralsQueryKeys } from '../referrals.query-keys';
import { billingQueryKeys } from '@/features/billing/billing.query-keys';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { createOutsourcedTest } from './create-outsourced-test.service';

export function useCreateOutsourcedTest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOutsourcedTest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referralsQueryKeys.outsourcedTests() });
      queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.daySummary() });
    },
  });
}
