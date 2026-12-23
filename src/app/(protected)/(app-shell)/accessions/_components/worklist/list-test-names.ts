import type { DetailedReport } from '@/features/reports/reports.interface';

export function listTestNames({ reportPanels }: Pick<DetailedReport, 'reportPanels'>): string {
  return reportPanels?.map(({ panel }) => panel?.name).filter(Boolean).join(', ') || 'No tests listed';
}
