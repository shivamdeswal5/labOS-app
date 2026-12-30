import { api } from '@/config/api-client';
import type { PageRequest } from '@/lib/page';
import type { ReportFilter, ReportListPage } from './list-reports.interface';

/** Unsigned reports by the time they are due, then signed ones, newest first. */
export const listReports = (filter: ReportFilter, page: PageRequest): Promise<ReportListPage> =>
  api.get<ReportListPage>('/reports', { params: { ...filter, ...page } });
