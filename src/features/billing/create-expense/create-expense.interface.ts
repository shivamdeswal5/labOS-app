import type { PaymentMethod, ExpenseCategory } from '@/features/billing/billing.interface';

export interface CreateExpenseRequest {
  category: ExpenseCategory;
  title: string;
  amount: number;
  expenseDate: string;
  paymentMethod: PaymentMethod;
  vendor?: string;
  vendorInvoiceNumber?: string;
  notes?: string;
}
