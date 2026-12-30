'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { recordPayment } from './record-payment.service';

/**
 * Reports show what is left to pay, so they are refreshed too. Also after a failure: the bill may have been paid by
 * someone else, or the payment saved although the connection dropped.
 */
export function useRecordPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recordPayment,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all });
    },
  });
}
