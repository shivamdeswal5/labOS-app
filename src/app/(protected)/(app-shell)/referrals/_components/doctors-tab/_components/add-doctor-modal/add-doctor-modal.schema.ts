import { z } from 'zod';
import { INDIAN_MOBILE_MESSAGE, toIndianMobile } from '@/lib/phone';

export const addDoctorSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the doctor's name").max(100, 'The name is too long'),
    clinic: z.string().trim().max(150, 'The clinic name is too long'),
    phone: z
      .string()
      .trim()
      .refine((phone) => !phone || toIndianMobile(phone) !== null, INDIAN_MOBILE_MESSAGE),
    email: z.string().trim().email('Enter a valid email address').or(z.literal('')),
    commissionType: z.enum(['NONE', 'PERCENTAGE', 'FLAT']),
    commissionValue: z.number().positive('Enter more than zero').optional(),
    notes: z.string().trim().max(500, 'Notes cannot be longer than 500 characters'),
  })
  .superRefine(({ commissionType, commissionValue }, context) => {
    if (commissionType === 'NONE') return;
    if (commissionValue === undefined) {
      context.addIssue({ code: 'custom', path: ['commissionValue'], message: 'Enter the commission' });
    } else if (commissionType === 'PERCENTAGE' && commissionValue > 100) {
      context.addIssue({ code: 'custom', path: ['commissionValue'], message: 'Enter 100 or less' });
    }
  });

export type AddDoctorValues = z.infer<typeof addDoctorSchema>;
