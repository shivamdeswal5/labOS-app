import { api } from '@/config/api-client';
import { toExpense, type ExpenseResponse } from '../billing.formatter';
import type { Expense } from '../billing.interface';
import type { CreateExpenseRequest } from './create-expense.interface';

export const createExpense = async (request: CreateExpenseRequest): Promise<Expense> =>
  toExpense(await api.post<ExpenseResponse>('/expenses', request));
