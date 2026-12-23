'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { referralsQueryKeys } from '../referrals.query-keys';
import { createDoctor } from './create-doctor.service';

export function useCreateDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDoctor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: referralsQueryKeys.doctors() });
      queryClient.invalidateQueries({ queryKey: referralsQueryKeys.commissionSummary() });
    },
  });
}
