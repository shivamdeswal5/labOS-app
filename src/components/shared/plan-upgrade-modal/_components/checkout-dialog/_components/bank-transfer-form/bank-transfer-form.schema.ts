import { z } from 'zod';

export const bankTransferSchema = z.object({
  utrNumber: z
    .string()
    .trim()
    .regex(/^\d{12}$/, 'Enter the 12 digits from your bank'),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d])?$/, 'This is not a valid GSTIN'),
  notes: z.string().trim().max(300, 'Use 300 characters or fewer'),
});

export type BankTransferValues = z.infer<typeof bankTransferSchema>;
