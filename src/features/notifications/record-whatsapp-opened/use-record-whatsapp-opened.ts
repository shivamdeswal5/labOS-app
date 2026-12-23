'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsQueryKeys } from '../notifications.query-keys';
import { recordWhatsAppOpened } from './record-whatsapp-opened.service';

export function useRecordWhatsAppOpened() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recordWhatsAppOpened,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all }),
  });
}
