'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { keepSavedReport } from '../reports.cache';
import { finalizeReport } from './finalize-report.service';

export function useFinalizeReport(reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => finalizeReport(reportId),
    onSuccess: (report) => keepSavedReport(queryClient, report),
  });
}
