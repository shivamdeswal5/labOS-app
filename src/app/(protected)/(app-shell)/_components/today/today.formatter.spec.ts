import { describe, expect, it } from 'vitest';
import type { ListedReport } from '@/features/reports/reports.interface';
import { describeDue, describeProgress } from '@/lib/report-progress';
import { describeMoneyDue, groupReports, listSpecimens } from './today.formatter';

const NOW = Date.parse('2026-12-24T06:30:00Z'); // noon in India
const inMinutes = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString();

/** Due in 30 minutes, nothing entered yet. */
const report = (changes: Partial<ListedReport> = {}): ListedReport => ({
  id: 'r-1',
  reportNumber: 'R-20261224-0001',
  status: 'DRAFT',
  createdAt: inMinutes(-30),
  finalizedAt: null,
  dueAt: inMinutes(30),
  enteredResultCount: 0,
  expectedResultCount: 2,
  hasAbnormalResult: false,
  patient: { id: 'p-1', name: 'Kavita Sharma', patientNumber: 'P-1' },
  doctorName: null,
  tests: [],
  amountDue: null,
  ...changes,
});
const due = (minutes: number) => report({ dueAt: inMinutes(minutes) });
const signedAt = (finalizedAt: string, changes: Partial<ListedReport> = {}) =>
  report({ status: 'FINALIZED', dueAt: null, finalizedAt, ...changes });

describe('describeDue', () => {
  it.each([
    [due(-5), '5 min late', 'late'],
    [due(-135), '2 h 15 min late', 'late'],
    [due(-3 * 24 * 60), '3 days late', 'late'],
    [due(30), '30 min left', 'soon'],
    [due(130), '2 h 10 min left', 'later'],
    [due(19 * 60), 'Tomorrow', 'later'],
    [due(3 * 24 * 60), '27 Dec 2026', 'later'],
    [report({ dueAt: null }), 'No time set', 'later'],
    [signedAt(inMinutes(-5)), 'Signed', 'signed'],
  ])('%#: says %s', (given, text, tone) => {
    expect(describeDue(given, NOW)).toEqual({ text, tone });
  });
});

describe('describeProgress', () => {
  it('counts the results and says when the report can be signed', () => {
    expect(describeProgress(report(), NOW)).toBe('Not started');
    expect(describeProgress(report({ enteredResultCount: 1 }), NOW)).toBe('1 of 2 entered');
    expect(describeProgress(report({ enteredResultCount: 2 }), NOW)).toBe('Ready to sign');
  });

  it('gives the time for a report signed today and the day for an older one', () => {
    expect(describeProgress(signedAt(inMinutes(-50)), NOW)).toBe('11:10 am');
    expect(describeProgress(signedAt('2026-12-20T05:00:00Z'), NOW)).toBe('20 Dec 2026');
  });
});

describe('groupReports', () => {
  it('puts late work first and signed reports last', () => {
    const groups = groupReports(
      [due(-90), due(10), due(40), due(600), report({ dueAt: null }), signedAt(inMinutes(-5)), signedAt('2026-12-20T05:00:00Z')],
      NOW,
    );
    expect(groups.map(({ title, reports }) => `${title} ${reports.length}`)).toEqual([
      'Late 1', 'Next hour 2', 'Later 1', 'No time set 1', 'Signed today 1', 'Signed before 1',
    ]);
  });

  it('counts "today" in India, not in UTC', () => {
    // 11:50 pm in India on the 23rd, then 20 minutes later on the 24th. In UTC both are the 23rd.
    expect(groupReports([signedAt('2026-12-23T18:20:00Z')], NOW)[0].key).toBe('signedBefore');
    expect(groupReports([signedAt('2026-12-23T18:40:00Z')], NOW)[0].key).toBe('signedToday');
  });
});

it('describeMoneyDue asks for what is left, only once the report is signed', () => {
  expect(describeMoneyDue(signedAt(inMinutes(-5), { amountDue: 350 }))).toBe('₹350 to collect');
  expect(describeMoneyDue(report({ amountDue: 350 }))).toBeNull();
  expect(describeMoneyDue(signedAt(inMinutes(-5), { amountDue: 0 }))).toBeNull();
  expect(describeMoneyDue(signedAt(inMinutes(-5)))).toBeNull();
});

it('listSpecimens names each tube once, in short', () => {
  const tests = [
    { name: 'Sugar', specimens: ['Fasting: 2.0 mL sodium fluoride plasma (grey top)', '2 hours after a meal: 2.0 mL sodium fluoride plasma (grey top)'] },
    { name: 'Lipid', specimens: ['3.0 mL serum (yellow or red top)'] },
    { name: 'Liver', specimens: ['3.0 mL serum (yellow or red top)'] },
  ];
  expect(listSpecimens(report({ tests }))).toBe('Fasting: grey top; 2 hours after a meal: grey top; yellow or red top');
  expect(listSpecimens(report())).toBe('Sample not set');
});

it.each([
  ['3.0 mL serum (yellow or red top), protected from light', 'yellow or red top, protected from light'],
  ['Fresh midstream urine, clean container', 'Fresh midstream urine, clean container'],
  ['Serum', 'Serum'],
  ['Serum (keep cold)', 'Serum (keep cold)'],
])('listSpecimens drops nothing that matters: %s', (specimen, words) => {
  expect(listSpecimens(report({ tests: [{ name: 'Test', specimens: [specimen] }] }))).toBe(words);
});
