import type { DetailedReport, ReportStatus } from '@/features/reports/reports.interface';
import { hasAbnormalResult } from '@/lib/report-status';

export interface WorklistFilter {
  search: string;
  status: 'ALL' | ReportStatus;
  isAbnormalOnly: boolean;
}

/** Search matches report number, patient name, phone, patient number or test name. */
export function filterReports(reports: DetailedReport[], filter: WorklistFilter): DetailedReport[] {
  const search = filter.search.trim().toLowerCase();
  return reports.filter((report) => {
    if (filter.status !== 'ALL' && report.status !== filter.status) return false;
    if (filter.isAbnormalOnly && !hasAbnormalResult(report)) return false;
    if (!search) return true;

    const { patient, reportPanels } = report;
    return [report.reportNumber, patient?.name, patient?.phone, patient?.patientNumber, ...(reportPanels ?? []).map(({ panel }) => panel?.name)]
      .some((text) => text?.toLowerCase().includes(search));
  });
}
