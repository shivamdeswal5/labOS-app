import { api } from '@/config/api-client';
import type { NotificationLog } from '../notifications.interface';
import type { RecordWhatsAppOpenedRequest } from './record-whatsapp-opened.interface';

/** Records that staff opened WhatsApp with a report message. Sends nothing. */
export const recordWhatsAppOpened = (request: RecordWhatsAppOpenedRequest): Promise<NotificationLog> =>
  api.post<NotificationLog>('/notifications/whatsapp-opened', request);
