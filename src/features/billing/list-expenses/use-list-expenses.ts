'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { PageRequest } from '@/lib/page';
import { billingQueryKeys } from '../billing.query-keys';
import type { ExpenseFilter } from './list-expenses.interface';
import { listExpenses } from './list-expenses.service';

export const useListExpenses = (filter: ExpenseFilter, page: PageRequest) =>
  useQuery({
    queryKey: billingQueryKeys.expenses(filter, page),
    queryFn: () => listExpenses(filter, page),
    placeholderData: keepPreviousData,
  });
