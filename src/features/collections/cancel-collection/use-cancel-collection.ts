'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { collectionsQueryKeys } from '../collections.query-keys';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { cancelCollection } from './cancel-collection.service';

export function useCancelCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collectionsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: reportsQueryKeys.dashboardStats() });
    },
  });
}
