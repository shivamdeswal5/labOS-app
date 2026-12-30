import { z } from 'zod';
import { todayInIndia } from '@/lib/formatters';
import { INDIAN_MOBILE_MESSAGE, toIndianMobile } from '@/lib/phone';

export const editPatientSchema = z
  .object({
    name: z.string().trim().min(2, 'Type the patient’s name').max(100, 'The name is too long'),
    sex: z.enum(['', 'FEMALE', 'MALE', 'OTHER']).refine(Boolean, 'Choose the sex. The normal ranges depend on it.'),
    dateOfBirth: z.string(),
    /** Used when the date of birth is not known. */
    age: z.string().trim().regex(/^\d{0,3}$/, 'Type the age as a number'),
    ageUnit: z.enum(['YRS', 'MOS', 'DAYS']),
    phone: z.string().trim().refine((phone) => phone === '' || toIndianMobile(phone) !== null, INDIAN_MOBILE_MESSAGE),
    address: z.string().trim().max(300, 'The address is too long'),
  })
  .superRefine(({ dateOfBirth, age }, context) => {
    if (dateOfBirth > todayInIndia()) context.addIssue({ code: 'custom', path: ['dateOfBirth'], message: 'This date is in the future' });
    if (!dateOfBirth && !age) context.addIssue({ code: 'custom', path: ['age'], message: 'Type the age or the date of birth' });
  });

export type EditPatientValues = z.infer<typeof editPatientSchema>;
