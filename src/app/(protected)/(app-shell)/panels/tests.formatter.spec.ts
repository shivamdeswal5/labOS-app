import { describe, expect, it } from 'vitest';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { describeCriticalLimits, describeRanges, groupTests } from './tests.formatter';

const years = (value: number) => ({ value, unit: 'years' as const });
const test = (name: string, category: string, isOffered = true) => ({ id: name, name, code: null, category, isOffered }) as MasterPanel;

describe('the list of tests', () => {
  it('groups by department, with the ones not offered now at the end', () => {
    const tests = [test('Old test', 'Blood', false), test('CBC', 'Blood'), test('TSH', 'Hormones'), test('ESR', 'Blood')];
    expect(groupTests(tests, '').map(({ title, tests: grouped }) => [title, grouped.map(({ name }) => name)])).toEqual([
      ['Blood', ['CBC', 'ESR']],
      ['Hormones', ['TSH']],
      ['Not offered now', ['Old test']],
    ]);
    expect(groupTests(tests, ' tsh ')).toHaveLength(1);
  });
});

describe('ranges in words', () => {
  it('says for whom each range is', () => {
    const ages = [{ to: years(18), min: 1, max: 2 }, { sex: 'MALE' as const, from: years(18), max: 1500 }, { from: { value: 6, unit: 'months' as const }, to: years(5), min: 3 }];
    expect(describeRanges({ type: 'by_age', ages })).toEqual([
      { text: '1 to 2', who: 'under 18 years' },
      { text: 'up to 1,500', who: 'Men, from 18 years' },
      { text: 'from 3', who: '6 months to 5 years' },
    ]);
    expect(describeRanges({ type: 'text', text: 'Absent' })).toEqual([{ text: 'Absent', who: '' }]);
    expect(describeRanges(null)[0].text).toBe('No normal range');
  });

  it('writes the critical limits once when they are the same for everyone', () => {
    const range = { type: 'gender_specific' as const, male: { min: 13, max: 17 }, female: { min: 12, max: 15 }, panicLow: 7, panicHigh: 20 };
    expect(describeCriticalLimits(range)).toEqual(['Critical at 7 or less, or 20 or more']);
    expect(describeCriticalLimits({ type: 'by_age', ages: [{ to: years(1), panicLow: 9 }, { from: years(1), panicLow: 7 }] })).toEqual([
      'Critical at 9 or less (under 1 year)',
      'Critical at 7 or less (from 1 year)',
    ]);
  });
});
