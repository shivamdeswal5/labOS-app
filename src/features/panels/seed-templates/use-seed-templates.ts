'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { panelsQueryKeys } from '../panels.query-keys';
import { seedTemplates } from './seed-templates.service';

export function useSeedTemplates() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: seedTemplates,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: panelsQueryKeys.list() }),
  });
}
