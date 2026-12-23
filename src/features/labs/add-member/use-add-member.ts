'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { addMember } from './add-member.service';

export function useAddMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: labsQueryKeys.members() }),
  });
}
