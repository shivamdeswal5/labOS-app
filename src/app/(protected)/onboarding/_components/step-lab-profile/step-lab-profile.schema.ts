import { z } from 'zod';
import { labPhoneNumbersSchema } from '@/lib/lab-phone-numbers';

export const labProfileStepSchema = z.object({
  name: z.string().trim().min(2, 'Enter the name of your lab').max(120, 'Use 120 characters or fewer'),
  address: z.string().trim().min(5, 'Enter the full address').max(300, 'Use 300 characters or fewer'),
  phoneNumbers: labPhoneNumbersSchema,
  accentColor: z.string().regex(/^#([0-9a-fA-F]{3}){1,2}$/, 'Choose a colour'),
  tagline: z.string().trim().max(200, 'Use 200 characters or fewer'),
  footerNote: z.string().trim().max(500, 'Use 500 characters or fewer'),
});

export type LabProfileStepValues = z.infer<typeof labProfileStepSchema>;
