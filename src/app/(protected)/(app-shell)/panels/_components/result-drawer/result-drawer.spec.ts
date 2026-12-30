import { describe, expect, it } from 'vitest';
import type { MasterParameter, StructuredNormalRange } from '@/features/panels/panels.interface';
import { toNormalRange, toResultValues } from './result-drawer.formatter';
import { resultSchema } from './result-drawer.schema';

const parameterWith = (normalRange: StructuredNormalRange | null, inputType: MasterParameter['inputType'] = 'NUMBER'): MasterParameter => ({
  id: 'p-1', name: 'Potassium', nameLocal: null, unit: 'mmol/L', inputType, options: null, method: null, normalRange, referenceText: '', sortOrder: 1,
});
const limits = { panicLow: 2.5, panicHigh: 6.5 };
const years = (value: number) => ({ value, unit: 'years' as const });

describe('a result opened and saved without a change', () => {
  it.each<[string, StructuredNormalRange | null, MasterParameter['inputType']]>([
    ['one range', { type: 'numeric', min: 3.5, max: 5.1, ...limits }, 'NUMBER'],
    ['only an upper limit', { type: 'numeric', max: 200 }, 'NUMBER'],
    ['critical limits alone', { type: 'numeric', ...limits }, 'NUMBER'],
    ['one for each sex', { type: 'gender_specific', male: { min: 13, max: 17 }, female: { min: 12, max: 15 }, panicLow: 7, panicHigh: 20 }, 'NUMBER'],
    ['by age', { type: 'by_age', ages: [{ to: years(18), min: 1, max: 2 }, { sex: 'MALE', from: years(18), max: 9, panicHigh: 20 }] }, 'NUMBER'],
    ['no range', null, 'NUMBER'],
    ['words', { type: 'text', text: 'Absent' }, 'TEXT'],
  ])('%s stays the same', (_, range, inputType) => {
    const values = toResultValues(parameterWith(range, inputType), 'Results');
    expect(resultSchema.safeParse(values).success).toBe(true);
    expect(JSON.parse(JSON.stringify(toNormalRange(values)))).toEqual(range);
  });
});

describe('a changed result', () => {
  const opened = toResultValues(parameterWith({ type: 'numeric', min: 3.5, max: 5.1 }), 'Results');
  const errorsOf = (values: typeof opened) => resultSchema.safeParse(values).error?.issues.map(({ path }) => path.join('.'));

  it('drops the numbers when it becomes words', () => {
    expect(toNormalRange({ ...opened, inputType: 'TEXT', usual: 'Normal' })).toEqual({ type: 'text', text: 'Normal' });
  });

  it('becomes a list by age when the critical limits of the sexes differ', () => {
    const [row] = opened.ranges;
    const ranges = [{ ...row, sex: 'MALE' as const, panicLow: 2 }, { ...row, sex: 'FEMALE' as const }];
    expect(toNormalRange({ ...opened, ranges })?.type).toBe('by_age');
  });

  it('is refused when a critical limit lies inside the normal range, or two ranges fit the same patient', () => {
    const [row] = opened.ranges;
    expect(errorsOf({ ...opened, ranges: [{ ...row, panicLow: 4 }] })).toEqual(['ranges.0.panicLow']);
    expect(errorsOf({ ...opened, ranges: [row, { ...row, sex: 'FEMALE' }] })).toEqual(['ranges.1.from']);
    expect(errorsOf({ ...opened, inputType: 'DROPDOWN', choices: 'Absent' })).toEqual(['choices']);
  });
});
