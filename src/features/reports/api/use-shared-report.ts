'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { DetailedReport } from '../types';

export const SHARED_REPORT_QUERY_KEY = (token: string) => ['reports', 'share', token] as const;

export function useSharedReport(token: string) {
  return useQuery<DetailedReport>({
    queryKey: SHARED_REPORT_QUERY_KEY(token),
    queryFn: async () => {
      if (!token) {
        throw new Error('Verification token is required');
      }
      return api.get<DetailedReport>(`/reports/share/${token}`);
    },
    enabled: Boolean(token),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
