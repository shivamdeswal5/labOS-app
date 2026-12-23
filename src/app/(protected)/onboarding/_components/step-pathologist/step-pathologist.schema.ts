import { z } from 'zod';

export const pathologistStepSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(100, 'Use 100 characters or fewer'),
  qualification: z.string().min(1, 'Choose your qualification'),
  councilRegistrationNumber: z.string().trim().max(50, 'Use 50 characters or fewer'),
  /** The image itself (data URL). */
  signatureUrl: z.string().nullable(),
});

export type PathologistStepValues = z.infer<typeof pathologistStepSchema>;
