import type { ListedReport } from '@/features/reports/reports.interface';
import { dayInIndia, formatDate, formatDuration, formatTime } from '@/lib/formatters';
import { rulesFor } from '@/lib/report-status';

export type DueTone = 'late' | 'soon' | 'later' | 'signed';

const MINUTE_MS = 60_000;
const HOUR_MINUTES = 60;
const DAY_MS = 24 * HOUR_MINUTES * MINUTE_MS;

const isSigned = (report: ListedReport) => rulesFor(report).isSigned;
export const isSignedToday = ({ finalizedAt }: ListedReport, now: number): boolean => finalizedAt !== null && dayInIndia(finalizedAt) === dayInIndia(now);

/** Every ordered result is entered and nobody has signed yet. */
export const isReadyToSign = (report: ListedReport): boolean =>
  !isSigned(report) && report.enteredResultCount > 0 && report.enteredResultCount >= report.expectedResultCount;

export function describeDue(report: ListedReport, now: number): { text: string; tone: DueTone } {
  if (isSigned(report)) return { text: 'Signed', tone: 'signed' };
  if (report.dueAt === null) return { text: 'No time set', tone: 'later' };
  const dueAt = Date.parse(report.dueAt);
  if (dueAt < now) return { text: `${formatDuration(Math.max(1, Math.floor((now - dueAt) / MINUTE_MS)))} late`, tone: 'late' };

  const minutesLeft = Math.ceil((dueAt - now) / MINUTE_MS);
  if (minutesLeft < HOUR_MINUTES) return { text: `${formatDuration(minutesLeft)} left`, tone: 'soon' };
  if (dayInIndia(dueAt) === dayInIndia(now)) return { text: `${formatDuration(minutesLeft)} left`, tone: 'later' };
  if (dayInIndia(dueAt) === dayInIndia(now + DAY_MS)) return { text: 'Tomorrow', tone: 'later' };
  return { text: formatDate(dueAt), tone: 'later' };
}

/** How far the report is: "Not started", "11 of 16 entered", "Ready to sign", or when it was signed. */
export function describeProgress(report: ListedReport, now: number): string {
  if (isSigned(report)) return isSignedToday(report, now) ? formatTime(report.finalizedAt) : formatDate(report.finalizedAt);
  if (isReadyToSign(report)) return 'Ready to sign';
  return report.enteredResultCount === 0 ? 'Not started' : `${report.enteredResultCount} of ${report.expectedResultCount} entered`;
}
