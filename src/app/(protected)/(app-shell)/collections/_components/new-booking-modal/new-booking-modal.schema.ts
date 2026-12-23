import { z } from 'zod';
import { INDIAN_MOBILE_MESSAGE, toIndianMobile } from '@/lib/phone';

export const newBookingSchema = z.object({
  patientName: z.string().trim().min(2, 'Enter the patient’s name').max(100, 'The name is too long'),
  patientPhone: z.string().trim().refine((phone) => toIndianMobile(phone) !== null, INDIAN_MOBILE_MESSAGE),
  age: z.string().trim().regex(/^\d{0,3}$/, 'Enter the age as a number'),
  ageUnit: z.enum(['YRS', 'MOS', 'DAYS']),
  sex: z.enum(['MALE', 'FEMALE', 'OTHER', '']).refine((sex) => Boolean(sex), 'Choose the sex'),
  address: z.string().trim().min(5, 'Enter the full address').max(300, 'The address is too long'),
  preferredDate: z.string().min(1, 'Choose the date'),
  timeSlot: z.string().min(1, 'Choose the time'),
  isFastingRequired: z.boolean(),
  testNames: z.array(z.string()),
  collectorId: z.string(),
  specialInstructions: z.string().trim().max(300, 'The note is too long'),
});

export type NewBookingValues = z.infer<typeof newBookingSchema>;
