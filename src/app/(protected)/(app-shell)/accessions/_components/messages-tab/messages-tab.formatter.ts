import type { SendableReport } from '@/components/shared/send-whatsapp-modal/send-whatsapp-modal.interface';
import type { NotificationLog } from '@/features/notifications/notifications.interface';

/** The report a message was about, ready to send again. Null when the message holds no report link. */
export function toSendableReport({ payload, recipientName, destination }: NotificationLog): SendableReport | null {
  if (!payload?.reportId || !payload.reportNumber || !payload.shareToken) return null;
  return {
    id: payload.reportId,
    reportNumber: payload.reportNumber,
    shareToken: payload.shareToken,
    patient: { name: recipientName, phone: destination },
  };
}
