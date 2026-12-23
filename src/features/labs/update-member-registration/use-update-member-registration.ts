'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { updateMemberRegistration } from './update-member-registration.service';

export function useUpdateMemberRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMemberRegistration,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: labsQueryKeys.profiles() });
      queryClient.invalidateQueries({ queryKey: labsQueryKeys.members() });
    },
  });
}
