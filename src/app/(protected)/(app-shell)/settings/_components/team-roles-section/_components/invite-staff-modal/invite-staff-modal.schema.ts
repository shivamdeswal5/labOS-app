import { z } from 'zod';

export const inviteStaffSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Name is too long'),
    email: z
      .string()
      .trim()
      .min(1, 'Email is required')
      .email('Enter a valid email address'),
    role: z.enum(['PATHOLOGIST', 'TECHNICIAN', 'PHLEBOTOMIST']),
    qualification: z.string().max(100, 'Qualification is too long').optional(),
    councilRegistrationNumber: z.string().max(50, 'Registration number is too long').optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role !== 'PATHOLOGIST') return;
    if (!data.qualification?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Qualification is required for pathologists (e.g. MD Pathology, DCP, DNB)',
        path: ['qualification'],
      });
    }
    if (!data.councilRegistrationNumber?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'A pathologist needs a medical council registration number to sign reports',
        path: ['councilRegistrationNumber'],
      });
    }
  });

export type InviteStaffSchema = z.infer<typeof inviteStaffSchema>;
