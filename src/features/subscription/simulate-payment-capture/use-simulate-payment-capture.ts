'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import { simulatePaymentCapture } from './simulate-payment-capture.service';

export function useSimulatePaymentCapture() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: simulatePaymentCapture,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all }),
  });
}
