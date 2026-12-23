import { api } from '@/config/api-client';
import { toInvoice, type InvoiceResponse } from '../billing.formatter';
import type { Invoice } from '../billing.interface';
import type { CreateInvoiceRequest } from './create-invoice.interface';

export const createInvoice = async (request: CreateInvoiceRequest): Promise<Invoice> =>
  toInvoice(await api.post<InvoiceResponse>('/invoices', request));
