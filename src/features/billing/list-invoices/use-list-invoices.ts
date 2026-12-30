'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { PageRequest } from '@/lib/page';
import { billingQueryKeys } from '../billing.query-keys';
import type { InvoiceFilter } from './list-invoices.interface';
import { listInvoices } from './list-invoices.service';

export const useListInvoices = (filter: InvoiceFilter, page: PageRequest) =>
  useQuery({
    queryKey: billingQueryKeys.invoices(filter, page),
    queryFn: () => listInvoices(filter, page),
    placeholderData: keepPreviousData,
  });
