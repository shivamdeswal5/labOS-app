import { toIndianMobile } from './phone';

/** Opens a chat with this number, with the message typed but not sent. */
export const whatsAppLink = (phone: string, message = ''): string =>
  `https://wa.me/${(toIndianMobile(phone) ?? phone).replace(/\D/g, '')}${message && `?text=${encodeURIComponent(message)}`}`;
