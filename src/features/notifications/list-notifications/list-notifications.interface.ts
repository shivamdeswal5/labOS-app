import type { NotificationChannel, NotificationStatus, RecipientType, NotificationType, NotificationLog } from '@/features/notifications/notifications.interface';

export interface ListNotificationsParams {
  channel?: NotificationChannel;
  status?: NotificationStatus;
  recipientType?: RecipientType;
  notificationType?: NotificationType;
  destination?: string;
  reportId?: string;
  page?: number;
  limit?: number;
}

export interface ListNotificationsResponse {
  data: NotificationLog[];
  total: number;
  page: number;
  limit: number;
}
