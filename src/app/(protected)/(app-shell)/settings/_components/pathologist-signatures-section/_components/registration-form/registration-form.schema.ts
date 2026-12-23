import { z } from 'zod';

export const registrationSchema = z.object({
  councilRegistrationNumber: z.string().trim().max(50, 'Registration number is too long'),
});

export type RegistrationValues = z.infer<typeof registrationSchema>;
