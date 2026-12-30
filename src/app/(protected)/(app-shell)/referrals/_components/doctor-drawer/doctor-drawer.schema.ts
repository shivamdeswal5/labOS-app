import { z } from 'zod';
import { INDIAN_MOBILE_MESSAGE, toIndianMobile } from '@/lib/phone';

export const doctorSchema = z.object({
  name: z.string().trim().min(2, 'Type the doctor’s name').max(150, 'The name is too long'),
  clinic: z.string().trim().max(200, 'The name is too long'),
  phone: z
    .string()
    .trim()
    .min(1, 'Type a phone number. It is needed for critical results.')
    .refine((phone) => phone === '' || toIndianMobile(phone) !== null, INDIAN_MOBILE_MESSAGE),
  notes: z.string().trim().max(500, 'The note is too long'),
});

export type DoctorValues = z.infer<typeof doctorSchema>;
