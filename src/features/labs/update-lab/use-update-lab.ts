'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { updateLab } from './update-lab.service';

export function useUpdateLab() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateLab,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: labsQueryKeys.currentLab() }),
  });
}
