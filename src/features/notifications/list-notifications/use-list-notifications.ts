'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { notificationsQueryKeys } from '../notifications.query-keys';
import type { ListNotificationsParams } from './list-notifications.interface';
import { listNotifications } from './list-notifications.service';

export const useListNotifications = (params?: ListNotificationsParams, options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: notificationsQueryKeys.list(params),
    queryFn: () => listNotifications(params),
    placeholderData: keepPreviousData,
    enabled: options?.enabled,
    staleTime: 15 * 1000,
  });

/** The newest message about one report, or null when none was ever prepared. */
export function useLatestReportNotification(reportId: string) {
  const params = { reportId, limit: 1 };
  return useQuery({
    queryKey: notificationsQueryKeys.list(params),
    queryFn: () => listNotifications(params),
    select: ({ data }) => data[0] ?? null,
    enabled: Boolean(reportId),
    staleTime: 15 * 1000,
  });
}
