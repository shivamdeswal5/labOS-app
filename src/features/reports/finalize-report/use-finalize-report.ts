'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsQueryKeys } from '../reports.query-keys';
import { finalizeReport } from './finalize-report.service';

export function useFinalizeReport(reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => finalizeReport(reportId),
    onSuccess: (report) => {
      queryClient.setQueryData(reportsQueryKeys.detail(reportId), report);
      return queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all });
    },
  });
}
