import { describe, expect, it } from 'vitest';
import type { ListedReport } from '@/features/reports/reports.interface';
import { countFigures, describeDue, describeMoneyDue, describeProgress, groupReports, limitGroups, searchReports } from './today.formatter';

const NOW = Date.parse('2026-12-24T06:30:00Z'); // noon in India
const minutesAgo = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

const value = { parameterId: 'p', value: '1' };
/** Taken 30 minutes ago, ready after 60, nothing entered yet. */
const report = (changes: object = {}): ListedReport =>
  ({
    id: 'r-1',
    reportNumber: 'R-20261224-0001',
    status: 'DRAFT',
    createdAt: minutesAgo(30),
    sampleCollectedAt: minutesAgo(30),
    patient: { name: 'Kavita Sharma', phone: '99999 00011', patientNumber: 'P-1' },
    refByDoctor: { name: 'Dr Anil Rao' },
    reportPanels: [{ panel: { name: 'Lipid profile', tatMinutes: 60 } }],
    values: [],
    expectedResultCount: 2,
    invoice: null,
    ...changes,
  }) as unknown as ListedReport;
const signedAt = (finalizedAt: string, changes: object = {}) => report({ status: 'FINALIZED', finalizedAt, ...changes });
const taken = (minutes: number) => report({ sampleCollectedAt: minutesAgo(minutes) });
const withTimes = (...minutes: (number | null)[]) =>
  report({ reportPanels: minutes.map((tatMinutes) => ({ panel: { name: 'Test', tatMinutes } })) });

describe('describeDue', () => {
  it.each([
    [taken(65), '5 min late', 'late'],
    [taken(60 + 135), '2 h 15 min late', 'late'],
    [taken(60 + 3 * 24 * 60), '3 days late', 'late'],
    [taken(30), '30 min left', 'soon'],
    [withTimes(30 + 130), '2 h 10 min left', 'later'],
    [withTimes(20 * 60), 'Tomorrow', 'later'],
    [withTimes(3 * 24 * 60), '27 Dec 2026', 'later'],
    [withTimes(null), 'No time set', 'later'],
  ])('%#: says %s', (given, text, tone) => {
    expect(describeDue(given, NOW)).toEqual({ text, tone });
  });

  it('waits for the slowest test', () => {
    expect(describeDue(withTimes(45, 160, null), NOW).text).toBe('2 h 10 min left');
  });
});

describe('describeProgress', () => {
  it('counts the results and says when the report can be signed', () => {
    expect(describeProgress(report(), NOW)).toBe('Not started');
    expect(describeProgress(report({ values: [value] }), NOW)).toBe('1 of 2 entered');
    expect(describeProgress(report({ values: [value, value] }), NOW)).toBe('Ready to sign');
  });

  it('gives the time for a report signed today and the day for an older one', () => {
    expect(describeProgress(signedAt(minutesAgo(50)), NOW)).toBe('11:10 am');
    expect(describeProgress(signedAt('2026-12-20T05:00:00Z'), NOW)).toBe('20 Dec 2026');
  });
});

describe('groupReports', () => {
  it('puts late work first, soonest due first in each group, and signed reports last', () => {
    const groups = groupReports(
      [signedAt('2026-12-20T05:00:00Z'), signedAt(minutesAgo(5)), withTimes(null), withTimes(600), taken(10), taken(40), taken(90)],
      NOW,
    );
    expect(groups.map(({ title, reports }) => `${title} ${reports.length}`)).toEqual([
      'Late 1', 'Next hour 2', 'Later 1', 'No time set 1', 'Signed today 1', 'Signed before 1',
    ]);
    expect(groups[1].reports.map(({ sampleCollectedAt }) => sampleCollectedAt)).toEqual([minutesAgo(40), minutesAgo(10)]);
  });

  it('counts "today" in India, not in UTC', () => {
    // 11:50 pm in India on the 23rd; in UTC that is still the same date as the evening of the 23rd.
    expect(groupReports([signedAt('2026-12-23T18:20:00Z')], NOW)[0].key).toBe('signedBefore');
    expect(groupReports([signedAt('2026-12-23T18:40:00Z')], NOW)[0].key).toBe('signedToday');
  });

  it('shows only as many reports as asked for, over all groups', () => {
    const groups = limitGroups(groupReports([taken(90), taken(80), taken(10)], NOW), 2);
    expect(groups.map(({ reports }) => reports.length)).toEqual([2]);
  });
});

describe('describeMoneyDue', () => {
  // The backend sends these amounts as text.
  const invoice = { totalAmount: '500.00', paidAmount: '150.00' };

  it('asks for what is left, only once the report is signed', () => {
    expect(describeMoneyDue(signedAt(minutesAgo(5), { invoice }))).toBe('₹350 to collect');
    expect(describeMoneyDue(report({ invoice }))).toBeNull();
    expect(describeMoneyDue(signedAt(minutesAgo(5), { invoice: { ...invoice, paidAmount: '500.00' } }))).toBeNull();
  });
});

describe('searchReports', () => {
  const find = (search: string, isAbnormalOnly = false) => searchReports([report()], { search, isAbnormalOnly }).length;

  it('finds a report by name, phone, number, test or doctor, with or without spaces', () => {
    expect(['kavita', '9999900011', 'R-20261224', 'lipid', 'anil rao', ''].map((text) => find(text))).toEqual([1, 1, 1, 1, 1, 1]);
    expect(find('imran')).toBe(0);
    expect(find('', true)).toBe(0);
  });
});

it('countFigures counts what waits and what is done today', () => {
  const reports = [taken(90), report({ values: [value, value] }), signedAt(minutesAgo(5)), signedAt('2026-12-20T05:00:00Z')];
  expect(countFigures(reports, NOW)).toEqual({ toFinish: 2, late: 1, readyToSign: 1, signedToday: 1 });
});
