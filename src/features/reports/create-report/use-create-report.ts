'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingQueryKeys } from '@/features/billing/billing.query-keys';
import { collectionsQueryKeys } from '@/features/collections/collections.query-keys';
import { patientsQueryKeys } from '@/features/patients/patients.query-keys';
import { reportsQueryKeys } from '../reports.query-keys';
import { createReport } from './create-report.service';

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReport,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: reportsQueryKeys.lists() }),
        // A home visit now knows its report.
        queryClient.invalidateQueries({ queryKey: collectionsQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.all }),
        // Their last visit is now.
        queryClient.invalidateQueries({ queryKey: patientsQueryKeys.lists() }),
      ]),
  });
}
