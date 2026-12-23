import { api } from '@/config/api-client';
import type { NotificationLog } from '../notifications.interface';
import type { ResendNotificationRequest } from './resend-notification.interface';

export const resendNotification = ({ id, dto }: { id: string; dto?: ResendNotificationRequest }): Promise<NotificationLog> =>
  api.post<NotificationLog>(`/notifications/${id}/resend`, dto ?? {});
