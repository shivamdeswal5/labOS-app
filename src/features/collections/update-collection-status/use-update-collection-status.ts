'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { collectionsQueryKeys } from '../collections.query-keys';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { updateCollectionStatus } from './update-collection-status.service';

export function useUpdateCollectionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCollectionStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collectionsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all });
    },
  });
}
