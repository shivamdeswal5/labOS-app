import { describe, expect, it } from 'vitest';
import { findCriticalLimitErrors, formatReferenceRange, parseReferenceRange, withCriticalLimits } from './reference-range';

describe('parseReferenceRange', () => {
  it.each([
    ['4 - 10', { type: 'numeric', min: 4, max: 10 }],
    ['0.5–1.2', { type: 'numeric', min: 0.5, max: 1.2 }],
    ['≤ 200', { type: 'numeric', max: 200 }],
    ['>= 40', { type: 'numeric', min: 40 }],
    ['M: 13 - 17 / F: 12 - 15', { type: 'gender_specific', male: { min: 13, max: 17 }, female: { min: 12, max: 15 } }],
    ['', null],
    ['about normal', 'invalid'],
    ['10 - 4', 'invalid'],
  ])('reads "%s" for a number parameter', (text, expected) => {
    expect(parseReferenceRange(text, true)).toEqual(expected);
  });

  it('keeps words as words for a text parameter', () => {
    expect(parseReferenceRange('0-5 /HPF', false)).toEqual({ type: 'text', text: '0-5 /HPF' });
  });

  it.each(['4 - 10', '≤ 200', '≥ 40', 'M: 13 - 17 / F: 12 - 15'])('shows "%s" the way it was typed', (text) => {
    const range = parseReferenceRange(text, true);
    expect(range === 'invalid' ? range : formatReferenceRange(range)).toBe(text);
  });
});

describe('critical limits', () => {
  const potassium = { type: 'numeric' as const, min: 3.5, max: 5.1 };
  const haemoglobin = { type: 'gender_specific' as const, male: { min: 13, max: 17 }, female: { min: 12, max: 15 } };

  it('replaces the old limits, and removes a limit that was cleared', () => {
    const saved = { ...potassium, panicLow: 2.5, panicHigh: 6.5 };
    expect(withCriticalLimits(saved, { criticalHigh: 6.2 })).toEqual({ ...potassium, panicHigh: 6.2 });
    expect(withCriticalLimits(saved, {})).toEqual(potassium);
  });

  it('works for a test without a normal range', () => {
    expect(withCriticalLimits(null, { criticalHigh: 400 })).toEqual({ type: 'numeric', panicHigh: 400 });
    expect(withCriticalLimits(null, {})).toBeNull();
  });

  it.each([
    [potassium, { criticalLow: 2.5, criticalHigh: 6.5 }, []],
    [potassium, { criticalLow: 4 }, ['criticalLow']],
    [potassium, { criticalHigh: 5 }, ['criticalHigh']],
    [haemoglobin, { criticalLow: 12.5, criticalHigh: 16 }, ['criticalLow', 'criticalHigh']],
    [null, { criticalLow: 10, criticalHigh: 5 }, ['criticalHigh']],
  ])('checks the limits against the normal range (%#)', (range, limits, wrongFields) => {
    const errors = Object.entries(findCriticalLimitErrors(range, limits));
    expect(errors.filter(([, message]) => message).map(([field]) => field)).toEqual(wrongFields);
  });
});
