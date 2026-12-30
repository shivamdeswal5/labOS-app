import { z } from 'zod';
import { formatCurrency } from '@/lib/formatters';

const AMOUNT_MESSAGE = { invalid_type_error: 'Enter the amount', required_error: 'Enter the amount' };

export const takePaymentSchema = (amountDue: number) =>
  z.object({
    amount: z
      .number(AMOUNT_MESSAGE)
      .positive('The amount must be more than ₹0')
      .max(amountDue, `Only ${formatCurrency(amountDue)} is left to pay`),
    paymentMethod: z.enum(['UPI', 'CASH', 'CARD', 'NET_BANKING', 'OTHER']),
    notes: z.string().trim().max(500, 'Notes cannot be longer than 500 characters'),
  });

export type TakePaymentValues = z.infer<ReturnType<typeof takePaymentSchema>>;
