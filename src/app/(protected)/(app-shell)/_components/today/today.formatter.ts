import type { ListedReport } from '@/features/reports/reports.interface';
import { amountDueOf } from '@/lib/amount-due';
import { dayInIndia, formatCurrency, formatDate, formatDuration, formatTime } from '@/lib/formatters';
import { dueTimeOf, isReadyToSign } from '@/lib/report-progress';
import { hasAbnormalResult, rulesFor } from '@/lib/report-status';
import type { DueTone, ReportGroup, ReportGroupKey, TodayFigures, TodayFilter, TodayTab } from './today.interface';

const MINUTE_MS = 60_000;
const HOUR_MINUTES = 60;
const DAY_MINUTES = 24 * HOUR_MINUTES;

const isSigned = (report: ListedReport) => rulesFor(report).isSigned;
const isSignedToday = (report: ListedReport, now: number) =>
  report.finalizedAt != null && dayInIndia(report.finalizedAt) === dayInIndia(now);

function groupOf(report: ListedReport, now: number): ReportGroupKey {
  if (isSigned(report)) return isSignedToday(report, now) ? 'signedToday' : 'signedBefore';
  const dueAt = dueTimeOf(report);
  if (dueAt === null) return 'noTime';
  if (dueAt < now) return 'late';
  return dueAt - now < HOUR_MINUTES * MINUTE_MS ? 'nextHour' : 'later';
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

/** Unsigned reports by the time they are due, soonest first; signed ones newest first. Empty groups are left out. */
export function groupReports(reports: ListedReport[], now: number): ReportGroup[] {
  const sortTime = (report: ListedReport) =>
    isSigned(report) ? -Date.parse(report.finalizedAt ?? report.createdAt) : (dueTimeOf(report) ?? Date.parse(report.createdAt));

  return GROUP_KEYS.map((key) => ({
    key,
    title: GROUP_TITLES[key],
    reports: reports.filter((report) => groupOf(report, now) === key).sort((a, b) => sortTime(a) - sortTime(b)),
  })).filter((group) => group.reports.length > 0);
}

/** The first `limit` reports over all groups, so a long history does not slow the page down. */
export function limitGroups(groups: ReportGroup[], limit: number): ReportGroup[] {
  let left = limit;
  return groups
    .map((group) => {
      const reports = group.reports.slice(0, left);
      left -= reports.length;
      return { ...group, reports };
    })
    .filter((group) => group.reports.length > 0);
}

const squash = (text: string) => text.toLowerCase().replace(/\s/g, '');

/** Search and "Abnormal only", before a tab is chosen. */
export function searchReports(reports: ListedReport[], { search, isAbnormalOnly }: TodayFilter): ListedReport[] {
  const wanted = squash(search);
  return reports.filter((report) => {
    if (isAbnormalOnly && !hasAbnormalResult(report)) return false;
    const { patient, refByDoctor, reportNumber } = report;
    return [patient.name, patient.phone, patient.patientNumber, reportNumber, refByDoctor?.name, listTestNames(report)].some(
      (text) => text && squash(text).includes(wanted),
    );
  });
}

const IN_TAB: Record<TodayTab, (report: ListedReport) => boolean> = {
  open: (report) => !isSigned(report),
  signed: isSigned,
  all: () => true,
};
export const reportsInTab = (reports: ListedReport[], tab: TodayTab): ListedReport[] => reports.filter(IN_TAB[tab]);

export const countFigures = (reports: ListedReport[], now: number): TodayFigures => ({
  toFinish: reportsInTab(reports, 'open').length,
  late: reports.filter((report) => groupOf(report, now) === 'late').length,
  readyToSign: reports.filter(isReadyToSign).length,
  signedToday: reports.filter((report) => isSignedToday(report, now)).length,
});

export function describeDue(report: ListedReport, now: number): { text: string; tone: DueTone } {
  if (isSigned(report)) return { text: 'Signed', tone: 'signed' };
  const dueAt = dueTimeOf(report);
  if (dueAt === null) return { text: 'No time set', tone: 'later' };
  if (dueAt < now) return { text: `${formatDuration(Math.max(1, Math.floor((now - dueAt) / MINUTE_MS)))} late`, tone: 'late' };

  const minutesLeft = Math.ceil((dueAt - now) / MINUTE_MS);
  if (minutesLeft < HOUR_MINUTES) return { text: `${formatDuration(minutesLeft)} left`, tone: 'soon' };
  if (dayInIndia(dueAt) === dayInIndia(now)) return { text: `${formatDuration(minutesLeft)} left`, tone: 'later' };
  if (dayInIndia(dueAt) === dayInIndia(now + DAY_MINUTES * MINUTE_MS)) return { text: 'Tomorrow', tone: 'later' };
  return { text: formatDate(dueAt), tone: 'later' };
}

/** How far the report is: "Not started", "11 of 16 entered", "Ready to sign", or when it was signed. */
export function describeProgress(report: ListedReport, now: number): string {
  if (isSigned(report)) return isSignedToday(report, now) ? formatTime(report.finalizedAt) : formatDate(report.finalizedAt);
  if (isReadyToSign(report)) return 'Ready to sign';
  return report.values.length === 0 ? 'Not started' : `${report.values.length} of ${report.expectedResultCount} entered`;
}

/** Money is asked for when the report is ready to give out, so only signed reports show it. */
export function describeMoneyDue(report: ListedReport): string | null {
  const { invoice } = report;
  if (!invoice || !isSigned(report)) return null;
  const amountDue = amountDueOf(invoice);
  return amountDue > 0 ? `${formatCurrency(amountDue)} to collect` : null;
}

export const listTestNames = ({ reportPanels }: Pick<ListedReport, 'reportPanels'>): string =>
  reportPanels.map(({ panel }) => panel.name).join(', ');
