'use client';

import { useQuery } from '@tanstack/react-query';
import type { ReportStatus } from '../reports.interface';
import { reportsQueryKeys } from '../reports.query-keys';
import { listReports } from './list-reports.service';

export function useListReports(status?: ReportStatus, patientId?: string) {
  return useQuery({
    queryKey: reportsQueryKeys.list(status, patientId),
    queryFn: () => listReports(status, patientId),
    staleTime: 15 * 1000,
    refetchInterval: 30 * 1000,
  });
}
