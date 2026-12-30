'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { recordCashCount } from './record-cash-count.service';

export function useRecordCashCount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recordCashCount,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: billingQueryKeys.cashBook() }),
  });
}
