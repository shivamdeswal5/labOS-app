import { z } from 'zod';
import { todayInIndia } from '@/lib/formatters';
import { INDIAN_MOBILE_MESSAGE, toIndianMobile } from '@/lib/phone';

export const bookVisitSchema = z
  .object({
    /** Set when the patient was found by phone, so the visit joins their record. */
    patientId: z.string(),
    phone: z.string().trim().refine((phone) => toIndianMobile(phone) !== null, INDIAN_MOBILE_MESSAGE),
    name: z.string().trim().min(2, 'Type the patient’s name').max(100, 'The name is too long'),
    age: z.string().trim().regex(/^\d{1,3}$/, 'Type the age'),
    ageUnit: z.enum(['YRS', 'MOS', 'DAYS']),
    sex: z.enum(['', 'FEMALE', 'MALE', 'OTHER']).refine(Boolean, 'Choose the sex'),
    address: z.string().trim().min(5, 'Type the address').max(300, 'The address is too long'),
    day: z.enum(['TODAY', 'TOMORROW', 'OTHER']),
    date: z.string(),
    timeSlot: z.string().min(1, 'Choose a time'),
    testNames: z.array(z.string()).min(1, 'Choose at least one test'),
    isFastingRequired: z.boolean(),
    /** Empty: decided later. */
    collectorId: z.string(),
    note: z.string().trim().max(300, 'The note is too long'),
  })
  .superRefine(({ day, date }, context) => {
    if (day === 'OTHER' && !(date >= todayInIndia())) context.addIssue({ code: 'custom', path: ['date'], message: 'Choose the day' });
  });

export type BookVisitValues = z.infer<typeof bookVisitSchema>;
