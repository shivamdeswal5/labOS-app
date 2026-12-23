'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import { scheduleDowngrade } from './schedule-downgrade.service';

export function useScheduleDowngrade() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: scheduleDowngrade,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all }),
  });
}
