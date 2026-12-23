import { api } from '@/config/api-client';
import { toInvoice, type InvoiceResponse } from '../billing.formatter';
import type { Invoice } from '../billing.interface';

export const listInvoices = async (): Promise<Invoice[]> => (await api.get<InvoiceResponse[]>('/invoices')).map(toInvoice);
