'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { referralsQueryKeys } from '../referrals.query-keys';
import { settleCommission } from './settle-commission.service';

export function useSettleCommission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: settleCommission,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: referralsQueryKeys.all }),
  });
}
