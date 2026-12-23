import { api } from '@/config/api-client';
import { toInvoice, type InvoiceResponse } from '../billing.formatter';
import type { Invoice } from '../billing.interface';
import type { RecordPaymentRequest } from './record-payment.interface';

export const recordPayment = async ({
  invoiceId,
  payload,
}: {
  invoiceId: string;
  payload: RecordPaymentRequest;
}): Promise<Invoice> => toInvoice(await api.post<InvoiceResponse>(`/invoices/${invoiceId}/payments`, payload));
