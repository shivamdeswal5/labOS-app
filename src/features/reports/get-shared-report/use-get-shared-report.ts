'use client';

import { useQuery } from '@tanstack/react-query';
import { reportsQueryKeys } from '../reports.query-keys';
import { getSharedReport } from './get-shared-report.service';

export function useGetSharedReport(shareToken: string) {
  return useQuery({
    queryKey: reportsQueryKeys.shared(shareToken),
    queryFn: () => getSharedReport(shareToken),
    enabled: Boolean(shareToken),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
