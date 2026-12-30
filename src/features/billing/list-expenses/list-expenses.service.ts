import { api } from '@/config/api-client';
import type { Page, PageRequest } from '@/lib/page';
import { toExpense, type ExpenseResponse } from '../billing.formatter';
import type { Expense } from '../billing.interface';
import type { ExpenseFilter } from './list-expenses.interface';

export async function listExpenses(filter: ExpenseFilter, page: PageRequest): Promise<Page<Expense>> {
  const { data, total } = await api.get<Page<ExpenseResponse>>('/expenses', { params: { ...filter, ...page } });
  return { data: data.map(toExpense), total };
}
