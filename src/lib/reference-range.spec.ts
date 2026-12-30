import { describe, expect, it } from 'vitest';
import { formatReferenceRange } from './reference-range';

describe('formatReferenceRange', () => {
  it.each([
    ['4 - 10', { type: 'numeric' as const, min: 4, max: 10 }],
    ['≤ 200', { type: 'numeric' as const, max: 200 }],
    ['≥ 40', { type: 'numeric' as const, min: 40 }],
    ['M: 13 - 17 / F: 12 - 15', { type: 'gender_specific' as const, male: { min: 13, max: 17 }, female: { min: 12, max: 15 } }],
    ['Absent', { type: 'text' as const, text: 'Absent' }],
    ['', null],
  ])('writes "%s"', (text, range) => {
    expect(formatReferenceRange(range)).toBe(text);
  });
});
