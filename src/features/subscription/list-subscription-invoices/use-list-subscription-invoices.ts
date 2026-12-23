'use client';

import { useQuery } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import { listSubscriptionInvoices } from './list-subscription-invoices.service';

export const useListSubscriptionInvoices = () =>
  useQuery({ queryKey: subscriptionQueryKeys.invoices(), queryFn: listSubscriptionInvoices, staleTime: 30 * 1000 });
