import type { NotificationChannel, NotificationLog, NotificationStatus } from '@/features/notifications/notifications.interface';

export const STATUS_TABS: { value: NotificationStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'OPENED_IN_WHATSAPP', label: 'Opened in WhatsApp' },
  { value: 'SENT', label: 'Sent' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'READ', label: 'Read' },
  { value: 'FAILED', label: 'Failed' },
];

export const CHANNEL_LABELS: Record<NotificationChannel, string> = { WHATSAPP: 'WhatsApp', SMS: 'SMS', EMAIL: 'Email' };

export const RECIPIENT_LABELS: Record<NotificationLog['recipientType'], string> = {
  PATIENT: 'Patient',
  DOCTOR: 'Doctor',
  LAB_STAFF: 'Staff',
};
