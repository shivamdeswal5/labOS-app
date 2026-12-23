import { api } from '@/config/api-client';
import type { ListNotificationsParams, ListNotificationsResponse } from './list-notifications.interface';

export const listNotifications = (params?: ListNotificationsParams): Promise<ListNotificationsResponse> =>
  api.get<ListNotificationsResponse>('/notifications', { params });
