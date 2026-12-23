import type { ListNotificationsParams } from './list-notifications/list-notifications.interface';

/** Every query key of the notifications area. Invalidate through these, never with hand-typed arrays. */
export const notificationsQueryKeys = {
  all: ['notifications'] as const,
  list: (params?: ListNotificationsParams) => [...notificationsQueryKeys.all, 'list', params] as const,
};
