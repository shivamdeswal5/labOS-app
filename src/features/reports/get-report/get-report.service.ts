import { api } from '@/config/api-client';
import { toInvoice, type InvoiceResponse } from '@/features/billing/billing.formatter';
import type { ReportWithDetails } from '../reports.interface';

export const getReport = async (reportId: string): Promise<ReportWithDetails> => {
  const report = await api.get<Omit<ReportWithDetails, 'invoice'> & { invoice: InvoiceResponse | null }>(`/reports/${reportId}`);
  return { ...report, invoice: report.invoice && toInvoice(report.invoice) };
};
