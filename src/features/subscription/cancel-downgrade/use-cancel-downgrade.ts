'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import { cancelDowngrade } from './cancel-downgrade.service';

export function useCancelDowngrade() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelDowngrade,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all }),
  });
}
