'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { recordPayment } from './record-payment.service';

/** Reports carry their invoice's payment status, so they are refreshed too. */
export function useRecordPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recordPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all });
    },
  });
}
