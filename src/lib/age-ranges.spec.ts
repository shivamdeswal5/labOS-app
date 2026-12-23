import { describe, expect, it } from 'vitest';
import type { AgeRange } from '@/features/panels/panels.interface';
import { findAgeGaps, findAgeRangeErrors, splitByAge } from './age-ranges';

const years = (value: number) => ({ value, unit: 'years' as const });

describe('findAgeRangeErrors', () => {
  it('accepts ranges that touch', () => {
    expect(findAgeRangeErrors([{ to: years(1), min: 1 }, { from: { value: 12, unit: 'months' }, min: 2 }])).toEqual([]);
  });

  it.each<[string, AgeRange[]]>([
    ['0.to', [{ from: years(2), to: { value: 24, unit: 'months' }, min: 1 }]],
    ['0.min', [{ from: years(2) }]],
    ['0.max', [{ min: 5, max: 4 }]],
    ['0.panicLow', [{ min: 5, panicLow: 6 }]],
    ['0.panicHigh', [{ max: 5, panicHigh: 4 }]],
    ['0.panicHigh', [{ panicLow: 5, panicHigh: 5 }]],
    ['1.from', [{ to: years(12), min: 1 }, { from: years(10), min: 2 }]],
    ['1.from', [{ min: 1 }, { sex: 'MALE', from: years(18), min: 2 }]],
  ])('marks the wrong field: %s (%#)', (path, ages) => {
    expect(findAgeRangeErrors(ages).map(({ index, field }) => `${index}.${field}`)).toEqual([path]);
  });
});

describe('findAgeGaps', () => {
  it.each<[AgeRange[], string[]]>([
    [[{ min: 1 }], []],
    [[{ from: years(18), min: 1 }], ['birth to 18 years']],
    [[{ from: years(5) }, { to: years(1) }], ['1 year to 5 years']],
    [[{ to: { value: 30, unit: 'days' } }, { from: { value: 1, unit: 'months' } }], []],
    [[{ to: years(18) }, { sex: 'MALE', from: years(18) }], ['Female: 18 years and over']],
    [[{ sex: 'MALE' }], ['Female: every age']],
  ])('%#', (ages, gaps) => {
    expect(findAgeGaps(ages)).toEqual(gaps);
  });
});

describe('splitByAge', () => {
  it('keeps the old limits for adults', () => {
    expect(splitByAge({ type: 'numeric', min: 4, max: 10, panicLow: 2 })).toMatchObject([{ to: years(18) }, { from: years(18), min: 4, max: 10, panicLow: 2 }]);
    expect(splitByAge({ type: 'gender_specific', male: { min: 13, max: 17 }, female: { min: 12, max: 15 } })).toHaveLength(3);
    expect(splitByAge(null)).toEqual([{ to: years(18) }]);
  });
});
