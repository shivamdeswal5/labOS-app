'use client';

import { useQuery } from '@tanstack/react-query';
import { reportsQueryKeys } from '../reports.query-keys';
import { getPatientSmartSummary } from './get-patient-smart-summary.service';

export function useGetPatientSmartSummary(shareToken: string, isEnabled = true) {
  return useQuery({
    queryKey: reportsQueryKeys.smartSummary(shareToken),
    queryFn: () => getPatientSmartSummary(shareToken),
    enabled: Boolean(shareToken) && isEnabled,
    staleTime: 60 * 60 * 1000,
  });
}
