'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsQueryKeys } from '../reports.query-keys';
import type { EnterResultsRequest } from './enter-results.interface';
import { enterResults } from './enter-results.service';

export function useEnterResults(reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    // One at a time, in order: an older save must never overwrite a newer one.
    scope: { id: `enter-results-${reportId}` },
    mutationFn: (results: EnterResultsRequest) => enterResults(reportId, results),
    onSuccess: (report) => {
      queryClient.setQueryData(reportsQueryKeys.detail(reportId), report);
      return queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all });
    },
  });
}
