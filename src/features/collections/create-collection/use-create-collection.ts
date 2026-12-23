'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { collectionsQueryKeys } from '../collections.query-keys';
import { reportsQueryKeys } from '@/features/reports/reports.query-keys';
import { createCollection } from './create-collection.service';

export function useCreateCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collectionsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: reportsQueryKeys.dashboardStats() });
    },
  });
}
