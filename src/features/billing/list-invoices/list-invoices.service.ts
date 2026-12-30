import { api } from '@/config/api-client';
import type { Page, PageRequest } from '@/lib/page';
import { toInvoice, type InvoiceResponse } from '../billing.formatter';
import type { Invoice } from '../billing.interface';
import type { InvoiceFilter } from './list-invoices.interface';

export async function listInvoices(filter: InvoiceFilter, page: PageRequest): Promise<Page<Invoice>> {
  const { data, total } = await api.get<Page<InvoiceResponse>>('/invoices', { params: { ...filter, ...page } });
  return { data: data.map(toInvoice), total };
}
