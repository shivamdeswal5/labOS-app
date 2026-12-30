import { describe, expect, it } from 'vitest';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { describeChange, describeRange, judge, latestOf, toTrendSeries } from './patient-record.formatter';

const range = { type: 'numeric' as const, min: 12, max: 15.5 };
const report = (id: string, day: string, value: string, changes: { unit?: string; isOutOfRange?: boolean; status?: string; name?: string } = {}) =>
  ({
    id,
    createdAt: `${day}T05:00:00Z`,
    status: changes.status ?? 'FINALIZED',
    reportPanels: [],
    signedPanels: [
      { sections: [{ parameters: [{ id: 'p', name: changes.name ?? 'Haemoglobin', unit: changes.unit ?? 'g/dL', normalRange: range }] }] },
    ],
    values: [{ parameterId: 'p', value, isOutOfRange: changes.isOutOfRange ?? false }],
  }) as unknown as DetailedReport;

describe('Results over time', () => {
  it('goes from the oldest to the newest signed result and says how it changed', () => {
    const [series] = toTrendSeries([report('c', '2026-03-03', '8.9', { isOutOfRange: true }), report('draft', '2026-04-01', '3', { status: 'DRAFT' }), report('a', '2025-03-10', '12.1')]);
    expect(series.points.map(({ value }) => value)).toEqual([12.1, 8.9]);
    expect(describeChange(series)).toBe('Down 3.2 since 10 Mar 2025');
    expect(judge(latestOf(series), series)).toBe('Low');
    expect(describeRange(series)).toBe('Normal 12 to 15.5 g/dL');
  });

  it('never puts two units on one line', () => {
    expect(toTrendSeries([report('a', '2025-03-10', '121', { unit: 'g/L' }), report('b', '2026-03-03', '12.1')])).toHaveLength(2);
  });

  it('puts what is outside normal now first', () => {
    const series = toTrendSeries([report('a', '2025-03-10', '13'), report('b', '2025-03-11', '20', { name: 'ESR', isOutOfRange: true })]);
    expect(series.map(({ name }) => name)).toEqual(['ESR', 'Haemoglobin']);
  });

  it('does not call a result normal when there is no range', () => {
    const [series] = toTrendSeries([report('a', '2025-03-10', '13')]);
    expect(judge(latestOf(series), { ...series, min: undefined, max: undefined })).toBe('No normal range');
  });
});
