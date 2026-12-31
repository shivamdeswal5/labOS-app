import type { NotificationChannel, NotificationLog, NotificationStatus } from '@/features/notifications/notifications.interface';

/** What happened to a message, in words. Pathiq cannot see whether a message opened in WhatsApp was really sent. */
export const STATUS_WORDS: Record<NotificationStatus, { text: string; className: string }> = {
  READ: { text: 'Read', className: 'text-signed' },
  DELIVERED: { text: 'Delivered', className: 'text-signed' },
  SENT: { text: 'Sent, not confirmed yet', className: 'text-muted-foreground' },
  PENDING: { text: 'Waiting to be sent', className: 'text-caution' },
  OPENED_IN_WHATSAPP: { text: 'Opened in WhatsApp', className: 'text-muted-foreground' },
  FAILED: { text: 'Not delivered', className: 'font-semibold text-destructive' },
};

export const CHANNEL_LABELS: Record<NotificationChannel, string> = { WHATSAPP: 'WhatsApp', SMS: 'SMS', EMAIL: 'Email' };

export const RECIPIENT_LABELS: Record<NotificationLog['recipientType'], string> = {
  PATIENT: 'Patient',
  DOCTOR: 'Doctor',
  LAB_STAFF: 'Staff',
};
