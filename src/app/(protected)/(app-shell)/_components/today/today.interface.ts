import type { ReportListPage } from '@/features/reports/list-reports/list-reports.interface';
import type { ListedReport } from '@/features/reports/reports.interface';

export type TodayTab = 'open' | 'signed' | 'all';

export type ReportGroupKey = 'late' | 'nextHour' | 'later' | 'noTime' | 'signedToday' | 'signedBefore';

export interface ReportGroup {
  key: ReportGroupKey;
  title: string;
  reports: ListedReport[];
}

export type TodayFigures = ReportListPage['summary'];
