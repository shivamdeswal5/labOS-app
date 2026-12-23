'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingQueryKeys } from '@/features/billing/billing.query-keys';
import { reportsQueryKeys } from '../reports.query-keys';
import { createReport } from './create-report.service';

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReport,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: reportsQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.all }),
      ]),
  });
}
