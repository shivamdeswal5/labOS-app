'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { updateMember } from './update-member.service';

export function useUpdateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: labsQueryKeys.profiles() });
      queryClient.invalidateQueries({ queryKey: labsQueryKeys.members() });
    },
  });
}
