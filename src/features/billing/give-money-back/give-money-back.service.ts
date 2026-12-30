import { api } from '@/config/api-client';
import { toInvoice, type InvoiceResponse } from '../billing.formatter';
import type { Invoice } from '../billing.interface';
import type { GiveMoneyBackRequest } from './give-money-back.interface';

export const giveMoneyBack = async ({ invoiceId, ...request }: GiveMoneyBackRequest): Promise<Invoice> =>
  toInvoice(await api.post<InvoiceResponse>(`/invoices/${invoiceId}/money-back`, request));
