import type { SexEnum } from '@/features/patients/patients.interface';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { printedParameterOf } from '@/lib/printed-parameter';
import { limitsFor } from '@/lib/range-checker';
import { rulesFor } from '@/lib/report-status';
import { parseResultNumber } from '@/lib/result-number';

export interface TrendPoint {
  /** ISO date and time of the visit. */
  measuredAt: string;
  value: number;
  isOutOfRange: boolean;
  reportNumber: string;
}

/** Every numeric result of one test, oldest first. */
export interface TrendSeries {
  key: string;
  label: string;
  unit: string;
  min?: number;
  max?: number;
  points: TrendPoint[];
}

/**
 * Groups signed results by test AND unit: 90 mg/dL and 5 mmol/L are the same glucose, but on one line they would look
 * like a collapse. The test measured most often comes first.
 */
export function toTrendSeries(reports: DetailedReport[], sex?: SexEnum): TrendSeries[] {
  const seriesByKey = new Map<string, TrendSeries>();
  const signedReports = reports
    .filter((report) => rulesFor(report).isSigned)
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

  for (const report of signedReports) {
    for (const result of report.values ?? []) {
      const value = parseResultNumber(result.value);
      const parameter = printedParameterOf(report, result);
      if (value === null || !parameter) continue;

      const unit = parameter.unit ?? '';
      const key = `${parameter.name}|${unit}`;
      const series = seriesByKey.get(key) ?? { key, label: unit ? `${parameter.name} (${unit})` : parameter.name, unit, points: [] };
      series.points.push({
        measuredAt: report.createdAt,
        value,
        isOutOfRange: result.isOutOfRange ?? false,
        reportNumber: report.reportNumber,
      });
      // The range printed on the latest report applies.
      seriesByKey.set(key, { ...series, ...limitsFor(parameter.normalRange, sex) });
    }
  }
  return [...seriesByKey.values()].sort((a, b) => b.points.length - a.points.length);
}

/** States the change only. Whether a rise is good or bad depends on the test, so that is left to the doctor. */
export function describeChange(points: TrendPoint[]): string {
  if (points.length < 2) return 'One result so far';
  const first = points[0].value;
  const latest = points[points.length - 1].value;
  if (latest === first) return 'No change since the first result';
  const direction = latest > first ? 'Up' : 'Down';
  const amount = first === 0 ? '' : ` ${Math.abs(((latest - first) / first) * 100).toFixed(1)}%`;
  return `${direction}${amount} since the first result`;
}

export function describeRange({ min, max, unit }: TrendSeries): string | null {
  if (min !== undefined && max !== undefined) return `Normal: ${min}–${max} ${unit}`;
  if (min !== undefined) return `Normal: ${min} ${unit} or more`;
  if (max !== undefined) return `Normal: ${max} ${unit} or less`;
  return null;
}
