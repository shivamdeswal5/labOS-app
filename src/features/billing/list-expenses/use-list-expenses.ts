'use client';

import { useQuery } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { listExpenses } from './list-expenses.service';

export const useListExpenses = () =>
  useQuery({ queryKey: billingQueryKeys.expenses(), queryFn: listExpenses, staleTime: 30 * 1000 });
