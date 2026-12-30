import type { PageRequest } from '@/lib/page';
import type { ReportFilter } from './list-reports/list-reports.interface';

/** Every query key of the reports area. Invalidate through these, never with hand-typed arrays. */
export const reportsQueryKeys = {
  /** Prefix: invalidating it refreshes every report list and report. */
  all: ['reports'] as const,
  /** Prefix: every list, without the single reports. */
  lists: () => [...reportsQueryKeys.all, 'list'] as const,
  list: (filter: ReportFilter, page: PageRequest) => [...reportsQueryKeys.lists(), filter, page] as const,
  listOfPatient: (patientId: string, limit: number) => [...reportsQueryKeys.lists(), 'patient', patientId, limit] as const,
  detail: (reportId: string) => [...reportsQueryKeys.all, 'detail', reportId] as const,
  shared: (shareToken: string) => [...reportsQueryKeys.all, 'shared', shareToken] as const,
  smartSummary: (shareToken: string) => [...reportsQueryKeys.shared(shareToken), 'smart-summary'] as const,
};
