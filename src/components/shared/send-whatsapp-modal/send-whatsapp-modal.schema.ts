import { z } from 'zod';
import { INDIAN_MOBILE_MESSAGE, toIndianMobile } from '@/lib/phone';

export const sendWhatsAppSchema = z.object({
  phone: z.string().refine((phone) => toIndianMobile(phone) !== null, INDIAN_MOBILE_MESSAGE),
  isPhoneSaved: z.boolean(),
});

export type SendWhatsAppValues = z.infer<typeof sendWhatsAppSchema>;
