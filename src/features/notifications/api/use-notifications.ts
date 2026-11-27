'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsService } from './notifications.service';
import type {
  NotificationLog,
  ListNotificationsParams,
  SendNotificationDto,
  ResendNotificationDto,
  NotificationSummaryStats,
} from '../types';

export const NOTIFICATIONS_BASE_QUERY_KEY = ['notifications'] as const;

export const NOTIFICATIONS_QUERY_KEY = (params?: ListNotificationsParams) =>
  ['notifications', 'list', params] as const;

export const REPORT_NOTIFICATION_QUERY_KEY = (reportId: string) =>
  ['notifications', 'report', reportId] as const;

export function useNotificationLogs(params?: ListNotificationsParams) {
  return useQuery<NotificationLog[]>({
    queryKey: NOTIFICATIONS_QUERY_KEY(params),
    queryFn: async () => {
      try {
        const response = await notificationsService.list(params);
        if (response && Array.isArray(response.data)) {
          return response.data;
        }
        return [];
      } catch (err) {
        console.warn('[useNotificationLogs] Failed to fetch notification logs:', err);
        return [];
      }
    },
    staleTime: 15 * 1000,
  });
}

export function useReportNotification(reportId: string) {
  return useQuery<NotificationLog | null>({
    queryKey: REPORT_NOTIFICATION_QUERY_KEY(reportId),
    queryFn: async () => {
      try {
        const response = await notificationsService.list({ reportId, limit: 1 });
        if (response && Array.isArray(response.data) && response.data.length > 0) {
          return response.data[0];
        }
        return null;
      } catch {
        return null;
      }
    },
    enabled: Boolean(reportId),
    staleTime: 15 * 1000,
  });
}

export function useSendNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: SendNotificationDto) => {
      return notificationsService.send(dto);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_BASE_QUERY_KEY });
      if (data?.payload?.reportId) {
        queryClient.invalidateQueries({
          queryKey: REPORT_NOTIFICATION_QUERY_KEY(String(data.payload.reportId)),
        });
      }
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function useResendNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      dto,
    }: {
      id: string;
      dto?: ResendNotificationDto;
    }) => {
      return notificationsService.resend(id, dto);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_BASE_QUERY_KEY });
      if (data?.payload?.reportId) {
        queryClient.invalidateQueries({
          queryKey: REPORT_NOTIFICATION_QUERY_KEY(String(data.payload.reportId)),
        });
      }
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function computeNotificationStats(logs: NotificationLog[]): NotificationSummaryStats {
  const totalDispatched = logs.length;
  const whatsAppCount = logs.filter((l) => l.channel === 'WHATSAPP').length;
  const deliveredCount = logs.filter(
    (l) => l.status === 'DELIVERED' || l.status === 'READ',
  ).length;
  const readCount = logs.filter((l) => l.status === 'READ').length;
  const failedCount = logs.filter((l) => l.status === 'FAILED').length;
  const pendingCount = logs.filter((l) => l.status === 'PENDING').length;

  const deliveryRatePercent =
    totalDispatched > 0
      ? Math.round((deliveredCount / totalDispatched) * 100)
      : 100;

  const readRatePercent =
    deliveredCount > 0 ? Math.round((readCount / deliveredCount) * 100) : 0;

  return {
    totalDispatched,
    whatsAppCount,
    deliveredCount,
    readCount,
    failedCount,
    pendingCount,
    deliveryRatePercent,
    readRatePercent,
  };
}
