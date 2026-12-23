'use client';

import { useQuery } from '@tanstack/react-query';
import { billingQueryKeys } from '../billing.query-keys';
import { listInvoices } from './list-invoices.service';

export const useListInvoices = () =>
  useQuery({ queryKey: billingQueryKeys.invoices(), queryFn: listInvoices, staleTime: 30 * 1000 });
