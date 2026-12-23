'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { panelsQueryKeys } from '../panels.query-keys';
import { createPanel } from './create-panel.service';

export function useCreatePanel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPanel,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: panelsQueryKeys.all }),
  });
}
