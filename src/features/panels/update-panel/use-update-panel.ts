'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { panelsQueryKeys } from '../panels.query-keys';
import { updatePanel } from './update-panel.service';

export function useUpdatePanel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePanel,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: panelsQueryKeys.all }),
  });
}
