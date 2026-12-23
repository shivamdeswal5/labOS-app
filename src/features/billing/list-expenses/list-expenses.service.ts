import { api } from '@/config/api-client';
import { toExpense, type ExpenseResponse } from '../billing.formatter';
import type { Expense } from '../billing.interface';

export const listExpenses = async (): Promise<Expense[]> => (await api.get<ExpenseResponse[]>('/expenses')).map(toExpense);
