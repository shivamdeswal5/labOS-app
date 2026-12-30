import { z } from 'zod';

/** The email is the sign-in name: asked for a new person, and never changed afterwards. */
export const personSchema = (isNew: boolean) =>
  z
    .object({
      fullName: z.string().trim().min(2, 'Type the full name').max(100, 'The name is too long'),
      email: isNew ? z.string().trim().min(1, 'Type the email').email('Type an email address') : z.string(),
      role: z.enum(['PATHOLOGIST', 'TECHNICIAN', 'PHLEBOTOMIST']),
      qualification: z.string().trim().max(100, 'Use at most 100 characters'),
      councilRegistrationNumber: z.string().trim().max(50, 'Use at most 50 characters'),
    })
    .superRefine(({ role, qualification, councilRegistrationNumber }, context) => {
      if (role !== 'PATHOLOGIST') return;
      if (!qualification) context.addIssue({ code: 'custom', path: ['qualification'], message: 'Type the qualification, for example MD Pathology' });
      if (!councilRegistrationNumber) {
        context.addIssue({ code: 'custom', path: ['councilRegistrationNumber'], message: 'A pathologist needs this number to sign reports' });
      }
    });

export type PersonValues = z.infer<ReturnType<typeof personSchema>>;
