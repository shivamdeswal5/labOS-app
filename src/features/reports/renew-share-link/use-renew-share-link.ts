'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsQueryKeys } from '../reports.query-keys';
import { renewShareLink } from './renew-share-link.service';

export function useRenewShareLink(reportId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => renewShareLink(reportId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reportsQueryKeys.detail(reportId) }),
  });
}
