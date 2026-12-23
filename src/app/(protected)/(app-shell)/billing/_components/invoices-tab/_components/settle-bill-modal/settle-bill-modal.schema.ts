import { z } from 'zod';

export const settleBillSchema = z.object({
  paymentMethod: z.enum(['UPI', 'CASH', 'CARD', 'NET_BANKING', 'OTHER']),
  notes: z.string().trim().max(500, 'Notes cannot be longer than 500 characters'),
});

export type SettleBillValues = z.infer<typeof settleBillSchema>;
