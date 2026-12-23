import { describe, expect, it } from 'vitest';
import { evaluateNormalRange } from '@/lib/range-checker';

const BY_SEX = { type: 'gender_specific' as const, male: { min: 13, max: 17 }, female: { min: 12, max: 15 } };

describe('evaluateNormalRange', () => {
  it('uses the range for the patient', () => {
    expect(evaluateNormalRange(BY_SEX, '12.5', 'FEMALE').status).toBe('NORMAL');
    expect(evaluateNormalRange(BY_SEX, '12.5', 'MALE').status).toBe('LOW');
  });

  it.each([
    ['there is no range', null, '12', 'MALE' as const],
    ['no range fits the patient', BY_SEX, '12', 'OTHER' as const],
    ['the value is not a number', { type: 'numeric' as const, min: 1, max: 2 }, 'haemolysed', 'MALE' as const],
  ])('never says normal when %s', (_reason, range, value, sex) => {
    expect(evaluateNormalRange(range, value, sex)).toMatchObject({ status: 'NOT_CHECKED', isOutOfRange: false });
  });

  it('reads commas in a number', () => {
    const whiteCells = { type: 'numeric' as const, min: 4000, max: 11000, panicLow: 2000, panicHigh: 30000 };
    expect(evaluateNormalRange(whiteCells, '7,500').status).toBe('NORMAL');
    expect(evaluateNormalRange(whiteCells, '12,500').status).toBe('HIGH');
    expect(evaluateNormalRange(whiteCells, '35,000').badgeLabel).toBe('CRITICAL HIGH');
    expect(evaluateNormalRange({ type: 'numeric', max: 150 }, '1,250').status).toBe('HIGH');
  });
});

describe('every kind of range', () => {
  const NUMERIC = { type: 'numeric' as const, min: 70, max: 100, panicLow: 50, panicHigh: 400 };
  const BY_SEX_CRITICAL = { ...BY_SEX, panicLow: 7, panicHigh: 20 };
  const TEXT = { type: 'text' as const, text: 'Nil / Negative' };

  it.each([
    ['', 'EMPTY', 'Empty'],
    ['50', 'PANIC', 'CRITICAL LOW'],
    ['50.1', 'LOW', 'LOW'],
    ['70', 'NORMAL', 'NORMAL'],
    ['100', 'NORMAL', 'NORMAL'],
    ['100.1', 'HIGH', 'HIGH'],
    ['400', 'PANIC', 'CRITICAL HIGH'],
    ['<50', 'NOT_CHECKED', 'Not checked'],
  ])('number range: "%s" is %s', (value, status, badgeLabel) => {
    const isOutOfRange = ['PANIC', 'LOW', 'HIGH'].includes(status);
    expect(evaluateNormalRange(NUMERIC, value)).toEqual({ status, badgeLabel, isOutOfRange, formattedRange: '70 – 100' });
  });

  it.each([
    ['18', 'MALE' as const, 'HIGH'],
    ['11', 'FEMALE' as const, 'LOW'],
    ['20', 'FEMALE' as const, 'PANIC'],
    ['5', 'OTHER' as const, 'PANIC'],
    ['12', undefined, 'NOT_CHECKED'],
  ])('range by sex: %s for %s is %s', (value, sex, status) => {
    expect(evaluateNormalRange(BY_SEX_CRITICAL, value, sex).status).toBe(status);
  });

  it.each([
    ['Negative', 'NORMAL', false],
    ['Positive', 'ABNORMAL', true],
  ])('text range: "%s" is %s', (value, status, isOutOfRange) => {
    expect(evaluateNormalRange(TEXT, value)).toMatchObject({ status, isOutOfRange });
  });

  it('writes the range as it is printed', () => {
    const printed = (range: Parameters<typeof evaluateNormalRange>[0], sex?: 'MALE' | 'FEMALE') => evaluateNormalRange(range, '', sex).formattedRange;
    expect(printed({ type: 'numeric', min: 40 })).toBe('≥ 40');
    expect(printed({ type: 'numeric', max: 200 })).toBe('≤ 200');
    expect(printed(BY_SEX, 'FEMALE')).toBe('12 – 15');
    expect(printed(BY_SEX)).toBe('M: 13–17 | F: 12–15');
    expect(printed(TEXT)).toBe('Nil / Negative');
    expect(printed(null)).toBe('Not Specified');
  });

  it('never says normal when the range itself is empty', () => {
    expect(evaluateNormalRange({ type: 'numeric' }, '5').status).toBe('NOT_CHECKED');
    expect(evaluateNormalRange({ type: 'text' }, 'Positive').status).toBe('NOT_CHECKED');
  });
});
