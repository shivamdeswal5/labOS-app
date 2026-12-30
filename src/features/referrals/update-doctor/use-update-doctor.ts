'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { referralsQueryKeys } from '../referrals.query-keys';
import { updateDoctor } from './update-doctor.service';

export function useUpdateDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDoctor,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: referralsQueryKeys.doctors() }),
  });
}
