'use client';

import { useQuery } from '@tanstack/react-query';
import { reportsQueryKeys } from '../reports.query-keys';
import { getReport } from './get-report.service';

export function useGetReport(reportId: string) {
  return useQuery({
    queryKey: reportsQueryKeys.detail(reportId),
    queryFn: () => getReport(reportId),
    enabled: Boolean(reportId),
    staleTime: 10 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
