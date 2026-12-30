import { expect, it } from 'vitest';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { findLastResults } from './find-last-results';

const report = (id: string, day: string, unit: string, value: string, status = 'FINALIZED') =>
  ({
    id,
    status,
    createdAt: `${day}T05:00:00Z`,
    reportPanels: [{ panel: { sections: [{ parameters: [{ id: `${id}-glucose`, name: 'Glucose', unit }] }] } }],
    values: value ? [{ parameterId: `${id}-glucose`, value }] : [],
  }) as unknown as DetailedReport;

const today = report('today', '2026-12-24', 'mg/dL', '', 'DRAFT');

it('takes the latest earlier signed report that has the same test in the same unit', () => {
  const others = [
    today,
    report('old', '2026-01-01', 'mg/dL', '90'),
    report('newer', '2026-06-01', 'mg/dL', '110'),
    report('other unit', '2026-09-01', 'mmol/L', '5'),
    report('not signed', '2026-10-01', 'mg/dL', '300', 'DRAFT'),
    report('after this one', '2026-12-25', 'mg/dL', '400'),
  ];
  expect(findLastResults(today, others)).toEqual({ sampledAt: '2026-06-01T05:00:00Z', valueById: { 'today-glucose': '110' } });
});

it('is null on a first visit', () => {
  expect(findLastResults(today, [today])).toBeNull();
});
