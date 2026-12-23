'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsQueryKeys } from '../reports.query-keys';
import type { EnterResultsRequest } from './enter-results.interface';
import { enterResults } from './enter-results.service';

export function useEnterResults(reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (results: EnterResultsRequest) => enterResults(reportId, results),
    onSuccess: (report) => {
      queryClient.setQueryData(reportsQueryKeys.detail(reportId), report);
      return queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all });
    },
  });
}
