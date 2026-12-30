import { z } from 'zod';

const AMOUNT_MESSAGE = { invalid_type_error: 'Enter the amount', required_error: 'Enter the amount' };

export const expenseSchema = z.object({
  category: z.enum(['REAGENTS', 'CONSUMABLES', 'EQUIPMENT', 'RENT', 'UTILITIES', 'SALARIES', 'MAINTENANCE', 'TRAVEL', 'OTHER'], { required_error: 'Choose the kind of spending' }),
  title: z.string().trim().min(2, 'Enter what the money was spent on').max(100, 'The description is too long'),
  vendor: z.string().trim().max(100, 'The name is too long'),
  amount: z.number(AMOUNT_MESSAGE).positive('The amount must be more than ₹0'),
  paymentMethod: z.enum(['UPI', 'CASH', 'CARD', 'NET_BANKING', 'OTHER']),
  expenseDate: z.string().min(1, 'Choose the date'),
});

export type ExpenseValues = z.infer<typeof expenseSchema>;
