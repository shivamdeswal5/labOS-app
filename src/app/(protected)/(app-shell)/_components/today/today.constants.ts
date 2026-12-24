import type { DueTone, TodayTab } from './today.interface';

export const TABS: { value: TodayTab; label: string }[] = [
  { value: 'open', label: 'To finish' },
  { value: 'signed', label: 'Signed' },
  { value: 'all', label: 'All' },
];

export const DUE_CLASSES: Record<DueTone, string> = {
  late: 'text-destructive',
  soon: 'text-foreground',
  later: 'text-muted-foreground',
  signed: 'text-signed',
};
