import type { DetailedReport, ListedReport } from '@/features/reports/reports.interface';
import { rulesFor } from './report-status';

const MINUTE_MS = 60_000;

/** When the slowest test should be ready, counted from taking the sample. Null: the lab set no time for these tests. */
export function dueTimeOf({ sampleCollectedAt, createdAt, reportPanels }: Pick<DetailedReport, 'sampleCollectedAt' | 'createdAt' | 'reportPanels'>): number | null {
  const longestMinutes = Math.max(0, ...reportPanels.map(({ panel }) => panel.tatMinutes ?? 0));
  return longestMinutes > 0 ? Date.parse(sampleCollectedAt ?? createdAt) + longestMinutes * MINUTE_MS : null;
}

type ProgressFields = Pick<ListedReport, 'status' | 'values' | 'expectedResultCount'>;

/** Every ordered result is entered and nobody has signed yet. */
export const isReadyToSign = (report: ProgressFields): boolean =>
  !rulesFor(report).isSigned && report.values.length > 0 && report.values.length >= report.expectedResultCount;
