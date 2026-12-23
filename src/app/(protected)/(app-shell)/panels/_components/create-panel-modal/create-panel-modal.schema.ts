import { z } from 'zod';

const PRICE_MESSAGE = { invalid_type_error: 'Enter the price', required_error: 'Enter the price' };

export const createPanelSchema = z.object({
  name: z.string().trim().min(2, 'Enter the name of the test').max(100, 'The name is too long'),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .max(20, 'Use at most 20 characters')
    .regex(/^[A-Z0-9-]*$/, 'Use only letters, numbers and dashes, for example BIO-09'),
  category: z.string().min(2, 'Choose a category'),
  price: z.number(PRICE_MESSAGE).min(0, 'The price cannot be negative'),
  specimenType: z.string().trim().min(2, 'Enter the sample').max(200, 'Use at most 200 characters'),
  tatMinutes: z.number().int('Enter whole minutes').min(1, 'Enter at least 1 minute').optional(),
  sectionName: z.string().trim().min(1, 'Enter a heading'),
  parameterName: z.string().trim().min(1, 'Enter what is measured'),
});

export type CreatePanelValues = z.infer<typeof createPanelSchema>;
