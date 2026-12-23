import { z } from 'zod';

export const receiveResultSchema = z.object({
  resultSummary: z.string().trim().min(2, 'Enter the result').max(5000, 'The result is too long'),
  referenceLabReportId: z.string().trim().max(100, 'Use at most 100 characters'),
  cost: z.number().min(0, 'The cost cannot be negative').optional(),
});

export type ReceiveResultValues = z.infer<typeof receiveResultSchema>;
