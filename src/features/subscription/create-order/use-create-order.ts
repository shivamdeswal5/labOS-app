'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import { createOrder } from './create-order.service';

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.current() }),
  });
}
