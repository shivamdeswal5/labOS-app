import { api } from '@/config/api-client';
import { toInvoice, type InvoiceResponse } from '../billing.formatter';
import type { Invoice } from '../billing.interface';

export const getInvoice = async (id: string): Promise<Invoice> => toInvoice(await api.get<InvoiceResponse>(`/invoices/${id}`));
