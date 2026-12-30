import { z } from 'zod';
import { formatCurrency } from '@/lib/formatters';

const AMOUNT_MESSAGE = { invalid_type_error: 'Enter the amount', required_error: 'Enter the amount' };

export const MONEY_BACK_REASONS = ['Test not done', 'Charged too much', 'Other'] as const;

export const moneyBackSchema = (paidAmount: number) =>
  z
    .object({
      amount: z.number(AMOUNT_MESSAGE).positive('The amount must be more than ₹0').max(paidAmount, `They have paid only ${formatCurrency(paidAmount)}`),
      paymentMethod: z.enum(['UPI', 'CASH', 'CARD', 'NET_BANKING', 'OTHER']),
      reason: z.enum(MONEY_BACK_REASONS, { required_error: 'Choose why' }),
      details: z.string().trim().max(400, 'The note is too long'),
    })
    .refine(({ reason, details }) => reason !== 'Other' || details !== '', { path: ['details'], message: 'Write why, for the owner to read later' });

export type MoneyBackValues = z.infer<ReturnType<typeof moneyBackSchema>>;
