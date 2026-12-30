import type { SexEnum } from '@/features/patients/patients.interface';
import type { PatientReport } from '@/features/reports/list-patient-reports/list-patient-reports.interface';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatDate } from '@/lib/formatters';
import { printedPanelsOf } from '@/lib/printed-parameter';
import { limitsFor } from '@/lib/range-checker';
import { rulesFor } from '@/lib/report-status';
import { parseResultNumber } from '@/lib/result-number';
import { sampledAt } from '@/lib/sampled-at';

export interface TrendPoint {
  reportId: string;
  /** ISO date and time the sample was taken. */
  measuredAt: string;
  value: number;
  isOutOfRange: boolean;
}

/** Every numeric result of one test, oldest first. */
export interface TrendSeries {
  key: string;
  name: string;
  unit: string;
  min?: number;
  max?: number;
  points: TrendPoint[];
}

const NUMBER = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 4 });
export const formatNumber = (value: number): string => NUMBER.format(value);

export const latestOf = ({ points }: TrendSeries): TrendPoint => points[points.length - 1];

/**
 * Groups signed results by test AND unit: 90 mg/dL and 5 mmol/L are the same glucose, but on one line they would look
 * like a collapse. In the order of the report, those now outside normal first.
 */
export function toTrendSeries(reports: DetailedReport[], sex?: SexEnum): TrendSeries[] {
  const seriesByKey = new Map<string, TrendSeries>();
  const signedReports = reports.filter((report) => rulesFor(report).isSigned).sort((a, b) => Date.parse(sampledAt(a)) - Date.parse(sampledAt(b)));

  for (const report of signedReports) {
    const parameters = printedPanelsOf(report).flatMap(({ sections }) => sections.flatMap((section) => section.parameters));
    for (const { id, name, unit, normalRange } of parameters) {
      const result = report.values.find(({ parameterId }) => parameterId === id);
      const value = parseResultNumber(result?.value ?? '');
      if (!result || value === null) continue;

      const key = `${name}|${unit ?? ''}`;
      const points = [
        ...(seriesByKey.get(key)?.points ?? []),
        { reportId: report.id, measuredAt: sampledAt(report), value, isOutOfRange: result.isOutOfRange ?? false },
      ];
      // The range printed on the latest report applies.
      seriesByKey.set(key, { key, name, unit: unit ?? '', points, ...limitsFor(normalRange, sex) });
    }
  }
  return [...seriesByKey.values()].sort((a, b) => Number(latestOf(b).isOutOfRange) - Number(latestOf(a).isOutOfRange));
}

/** The saved verdict of the report, in words. The range only tells on which side it is. */
export function judge(point: TrendPoint, { min, max }: TrendSeries): 'Low' | 'High' | 'Outside normal' | 'Normal' | 'No normal range' {
  if (point.isOutOfRange) {
    if (min !== undefined && point.value < min) return 'Low';
    return max !== undefined && point.value > max ? 'High' : 'Outside normal';
  }
  return min === undefined && max === undefined ? 'No normal range' : 'Normal';
}

/** States the change only. Whether a rise is good or bad depends on the test, so that is left to the doctor. */
export function describeChange({ points }: TrendSeries): string {
  if (points.length < 2) return 'One result so far';
  const [first] = points;
  const change = Number((points[points.length - 1].value - first.value).toFixed(4));
  const day = formatDate(first.measuredAt);
  if (change === 0) return `Same as on ${day}`;
  return `${change > 0 ? 'Up' : 'Down'} ${formatNumber(Math.abs(change))} since ${day}`;
}

export function describeRange({ min, max, unit }: TrendSeries): string {
  if (min !== undefined && max !== undefined) return `Normal ${formatNumber(min)} to ${formatNumber(max)} ${unit}`;
  if (min !== undefined) return `Normal ${formatNumber(min)} ${unit} or more`;
  if (max !== undefined) return `Normal ${formatNumber(max)} ${unit} or less`;
  return 'The lab has not set a normal range';
}

export const namesOfTests = (report: PatientReport): string => printedPanelsOf(report).map(({ name }) => name).join(', ') || 'No tests listed';

export const countAbnormal = ({ values }: PatientReport): number => values.filter(({ isOutOfRange }) => isOutOfRange).length;
