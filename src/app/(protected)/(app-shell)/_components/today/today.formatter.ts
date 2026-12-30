import type { ListedReport } from '@/features/reports/reports.interface';
import { formatCurrency } from '@/lib/formatters';
import { isSignedToday } from '@/lib/report-progress';
import { rulesFor } from '@/lib/report-status';
import type { ReportGroup, ReportGroupKey } from './today.interface';

const MINUTE_MS = 60_000;
const HOUR_MINUTES = 60;

const isSigned = (report: ListedReport) => rulesFor(report).isSigned;

function groupOf(report: ListedReport, now: number): ReportGroupKey {
  if (isSigned(report)) return isSignedToday(report, now) ? 'signedToday' : 'signedBefore';
  if (report.dueAt === null) return 'noTime';
  const msLeft = Date.parse(report.dueAt) - now;
  if (msLeft < 0) return 'late';
  return msLeft < HOUR_MINUTES * MINUTE_MS ? 'nextHour' : 'later';
}

const GROUP_TITLES: Record<ReportGroupKey, string> = {
  late: 'Late',
  nextHour: 'Next hour',
  later: 'Later',
  noTime: 'No time set',
  signedToday: 'Signed today',
  signedBefore: 'Signed before',
};
const GROUP_KEYS = Object.keys(GROUP_TITLES) as ReportGroupKey[];

/** Puts a heading above each part of the page. The backend has already sorted the reports. Empty groups are left out. */
export const groupReports = (reports: ListedReport[], now: number): ReportGroup[] =>
  GROUP_KEYS.map((key) => ({
    key,
    title: GROUP_TITLES[key],
    reports: reports.filter((report) => groupOf(report, now) === key),
  })).filter((group) => group.reports.length > 0);

/** Money is asked for when the report is ready to give out, so only signed reports show it. */
export const describeMoneyDue = (report: ListedReport): string | null =>
  isSigned(report) && report.amountDue ? `${formatCurrency(report.amountDue)} to collect` : null;

export const listTestNames = ({ tests }: ListedReport): string => tests.map(({ name }) => name).join(', ');

/** What was collected, exactly as the lab set it. Never guessed: the wrong tube can spoil a sample. */
export const listSpecimens = ({ tests }: ListedReport): string =>
  [...new Set(tests.flatMap(({ specimens }) => specimens))].join('; ') || 'Sample not set';
