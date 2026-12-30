'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { PageRequest } from '@/lib/page';
import { billingQueryKeys } from '../billing.query-keys';
import type { PaymentFilter } from './list-payments.interface';
import { listPayments } from './list-payments.service';

export const useListPayments = (filter: PaymentFilter, page: PageRequest) =>
  useQuery({ queryKey: billingQueryKeys.payments(filter, page), queryFn: () => listPayments(filter, page), placeholderData: keepPreviousData });
