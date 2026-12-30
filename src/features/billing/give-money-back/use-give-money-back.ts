'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { billingQueryKeys } from '../billing.query-keys';
import { giveMoneyBack } from './give-money-back.service';

/** Also refreshed after a failure: it may have been saved although the connection dropped. */
export function useGiveMoneyBack() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: giveMoneyBack,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all });
    },
  });
}
