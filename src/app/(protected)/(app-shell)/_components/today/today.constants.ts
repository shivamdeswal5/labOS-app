import type { ReportStatus } from '@/features/reports/reports.interface';
import type { DueTone } from '@/lib/report-progress';
import type { TodayTab } from './today.interface';

export const TABS: { value: TodayTab; label: string; status?: ReportStatus }[] = [
  { value: 'open', label: 'To finish', status: 'DRAFT' },
  { value: 'signed', label: 'Signed', status: 'FINALIZED' },
  { value: 'all', label: 'All' },
];

export const DUE_CLASSES: Record<DueTone, string> = {
  late: 'text-destructive',
  soon: 'text-foreground',
  later: 'text-muted-foreground',
  signed: 'text-signed',
};
