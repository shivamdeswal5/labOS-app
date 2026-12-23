export type NotificationChannel = 'WHATSAPP' | 'SMS' | 'EMAIL';

export type NotificationStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'OPENED_IN_WHATSAPP';

export type RecipientType = 'PATIENT' | 'DOCTOR' | 'LAB_STAFF';

export type NotificationType =
  | 'REPORT_READY'
  | 'REPORT_AMENDED'
  | 'COLLECTION_BOOKED'
  | 'CRITICAL_ALERT';

export interface NotificationPayload {
  reportId?: string;
  reportNumber?: string;
  patientId?: string;
  shareToken?: string;
  reportUrl?: string;
  [key: string]: unknown;
}

export interface NotificationLog {
  id: string;
  labId: string;
  recipientType: RecipientType;
  recipientName: string;
  destination: string;
  channel: NotificationChannel;
  notificationType: NotificationType;
  status: NotificationStatus;
  messageContent: string;
  payload?: NotificationPayload | null;
  provider: string;
  providerMessageId?: string | null;
  sentAt?: string | null;
  deliveredAt?: string | null;
  failureReason?: string | null;
  createdAt: string;
  updatedAt?: string;
}
