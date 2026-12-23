'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import { submitOfflinePayment } from './submit-offline-payment.service';

export function useSubmitOfflinePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitOfflinePayment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all }),
  });
}
