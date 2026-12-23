import type { ReportStatus } from './reports.interface';

/** Every query key of the reports area. Invalidate through these, never with hand-typed arrays. */
export const reportsQueryKeys = {
  /** Prefix: invalidating it refreshes every report list, report and the dashboard numbers. */
  all: ['reports'] as const,
  list: (status?: ReportStatus, patientId?: string) => [...reportsQueryKeys.all, 'list', { status, patientId }] as const,
  detail: (reportId: string) => [...reportsQueryKeys.all, 'detail', reportId] as const,
  shared: (shareToken: string) => [...reportsQueryKeys.all, 'shared', shareToken] as const,
  smartSummary: (shareToken: string) => [...reportsQueryKeys.shared(shareToken), 'smart-summary'] as const,
  dashboardStats: () => [...reportsQueryKeys.all, 'dashboard-stats'] as const,
};
