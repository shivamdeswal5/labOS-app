import { api } from '@/config/api-client';
import type { Page, PageRequest } from '@/lib/page';
import type { ListedPayment, PaymentFilter } from './list-payments.interface';

/** Newest first. */
export const listPayments = (filter: PaymentFilter, page: PageRequest): Promise<Page<ListedPayment>> =>
  api.get<Page<ListedPayment>>('/billing/payments', { params: { ...filter, ...page } });
