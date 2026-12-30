'use client';

import { useQuery } from '@tanstack/react-query';
import type { Invoice } from '../billing.interface';
import { billingQueryKeys } from '../billing.query-keys';
import { getInvoice } from './get-invoice.service';

/** `listed`: the bill as a list already has it, so opening it asks for nothing. */
export const useGetInvoice = (id: string, listed?: Invoice) =>
  useQuery({ queryKey: billingQueryKeys.invoice(id), queryFn: () => getInvoice(id), initialData: listed });
