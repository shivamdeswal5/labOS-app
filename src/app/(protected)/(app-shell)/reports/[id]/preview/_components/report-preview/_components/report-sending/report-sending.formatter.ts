import type { NotificationLog, NotificationStatus } from '@/features/notifications/notifications.interface';
import { formatPhone } from '@/lib/phone';
import { formatMoment } from '@/lib/formatters';

/** Pathiq says no more than it knows: opening WhatsApp is not the same as sending. */
const WORDS: Record<NotificationStatus, string> = {
  READ: 'Read by',
  DELIVERED: 'Delivered to',
  SENT: 'Sent to',
  PENDING: 'Waiting to be sent to',
  OPENED_IN_WHATSAPP: 'Opened in WhatsApp for',
  FAILED: 'Not delivered to',
};
const DONE: readonly NotificationStatus[] = ['READ', 'DELIVERED', 'SENT'];

export function describeLatestMessage(message: NotificationLog | null | undefined): { text: string; isDone: boolean; isFailed: boolean } {
  if (!message) return { text: 'Not sent to the patient yet.', isDone: false, isFailed: false };
  const { status, destination, sentAt, createdAt } = message;
  return {
    text: `${WORDS[status]} ${formatPhone(destination)}, ${formatMoment(sentAt ?? createdAt)}`,
    isDone: DONE.includes(status),
    isFailed: status === 'FAILED',
  };
}
