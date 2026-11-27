'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { DetailedReport, ReportStatus } from '../types';

export const REPORTS_QUERY_KEY = (status?: ReportStatus, patientId?: string) =>
  ['reports', { status, patientId }] as const;

export function useReports(status?: ReportStatus, patientId?: string) {
  return useQuery<DetailedReport[]>({
    queryKey: REPORTS_QUERY_KEY(status, patientId),
    queryFn: async () => {
      try {
        const queryParams = new URLSearchParams();
        if (status) queryParams.append('status', status);
        if (patientId) queryParams.append('patientId', patientId);

        const url = `/reports${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
        const data = await api.get<DetailedReport[]>(url);

        if (Array.isArray(data)) {
          return data;
        }

        return [];
      } catch (err) {
        console.warn('[useReports] Failed to fetch /reports:', err);
        return [];
      }
    },
    staleTime: 15 * 1000,
    refetchInterval: 30 * 1000,
  });
}
