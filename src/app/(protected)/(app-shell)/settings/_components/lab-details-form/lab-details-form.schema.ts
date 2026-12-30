import { z } from 'zod';
import { labPhoneNumbersSchema } from '@/lib/lab-phone-numbers';

export const labDetailsSchema = z.object({
  name: z.string().trim().min(2, 'Enter the name of your lab').max(120, 'Use 120 characters or fewer'),
  address: z.string().trim().min(5, 'Enter the full address').max(300, 'Use 300 characters or fewer'),
  phoneNumbers: labPhoneNumbersSchema,
  /** The picture itself, or null for none. */
  logoUrl: z.string().nullable(),
});

export type LabDetailsValues = z.infer<typeof labDetailsSchema>;
