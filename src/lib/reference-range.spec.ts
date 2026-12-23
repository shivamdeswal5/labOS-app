import { describe, expect, it } from 'vitest';
import { formatReferenceRange, parseReferenceRange } from './reference-range';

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

  it('keeps the critical limits when the range changes', () => {
    const previous = { type: 'numeric' as const, min: 3.5, max: 5.1, panicLow: 2.5, panicHigh: 6.5 };
    expect(parseReferenceRange('3.6 - 5.2', true, previous)).toEqual({ ...previous, min: 3.6, max: 5.2 });
  });

  it('keeps words as words for a text parameter', () => {
    expect(parseReferenceRange('0-5 /HPF', false)).toEqual({ type: 'text', text: '0-5 /HPF' });
  });

  it.each(['4 - 10', '≤ 200', '≥ 40', 'M: 13 - 17 / F: 12 - 15'])('shows "%s" the way it was typed', (text) => {
    const range = parseReferenceRange(text, true);
    expect(range === 'invalid' ? range : formatReferenceRange(range)).toBe(text);
  });
});
