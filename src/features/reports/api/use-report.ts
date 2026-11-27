'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { DetailedReport } from '../types';

export const REPORT_QUERY_KEY = (id: string) => ['reports', id] as const;

export function useReport(reportId: string) {
  return useQuery<DetailedReport>({
    queryKey: REPORT_QUERY_KEY(reportId),
    queryFn: async () => {
      if (!reportId) {
        throw new Error('Report ID is required');
      }
      return api.get<DetailedReport>(`/reports/${reportId}`);
    },
    enabled: Boolean(reportId),
    staleTime: 10 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
