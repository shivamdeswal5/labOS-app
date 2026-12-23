'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsQueryKeys } from '../notifications.query-keys';
import { resendNotification } from './resend-notification.service';

export function useResendNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resendNotification,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all }),
  });
}
