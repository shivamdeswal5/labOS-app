import { z } from 'zod';

export const newSendOutSchema = z.object({
  reportId: z.string().min(1, 'Choose the patient'),
  testName: z.string().trim().min(2, 'Enter the test').max(100, 'The test name is too long'),
  referenceLabName: z.string().trim().min(2, 'Enter the lab').max(100, 'The lab name is too long'),
  courierName: z.string().trim().max(100, 'Use at most 100 characters'),
  courierTrackingNumber: z.string().trim().max(100, 'Use at most 100 characters'),
  cost: z.number().min(0, 'The cost cannot be negative').optional(),
  notes: z.string().trim().max(500, 'Notes cannot be longer than 500 characters'),
});

export type NewSendOutValues = z.infer<typeof newSendOutSchema>;
