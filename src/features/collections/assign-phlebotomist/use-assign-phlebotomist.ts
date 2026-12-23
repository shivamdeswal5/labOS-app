'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { collectionsQueryKeys } from '../collections.query-keys';
import { assignPhlebotomist } from './assign-phlebotomist.service';

export function useAssignPhlebotomist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assignPhlebotomist,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: collectionsQueryKeys.all }),
  });
}
