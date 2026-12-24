import type { ListedReport } from '@/features/reports/reports.interface';

export type TodayTab = 'open' | 'signed' | 'all';

export interface TodayFilter {
  search: string;
  isAbnormalOnly: boolean;
}

export type ReportGroupKey = 'late' | 'nextHour' | 'later' | 'noTime' | 'signedToday' | 'signedBefore';

export interface ReportGroup {
  key: ReportGroupKey;
  title: string;
  reports: ListedReport[];
}

export interface TodayFigures {
  toFinish: number;
  late: number;
  readyToSign: number;
  signedToday: number;
}

export type DueTone = 'late' | 'soon' | 'later' | 'signed';
