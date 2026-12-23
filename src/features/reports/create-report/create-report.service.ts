import { api } from '@/config/api-client';
import { toInvoice, type InvoiceResponse } from '@/features/billing/billing.formatter';
import type { Report } from '../reports.interface';
import type { CreateReportRequest } from './create-report.interface';

type CreateReportResponse = Omit<Report, 'invoice'> & { invoice?: InvoiceResponse | null };

/** Creates the report and its invoice together. */
export const createReport = async (request: CreateReportRequest): Promise<Report> => {
  const report = await api.post<CreateReportResponse>('/reports', request);
  return { ...report, invoice: report.invoice ? toInvoice(report.invoice) : null };
};
