import type { SexEnum } from '@/features/patients/patients.interface';
import type { StructuredNormalRange } from '@/features/reports/reports.interface';
import { limitsFor } from '@/lib/range-checker';
import { parseResultNumber } from '@/lib/result-number';

/** Where a result lies on its own small line, in percent. */
export interface ResultScale {
  position: number;
  bandStart: number;
  bandEnd: number;
  /** "0.9 below normal". Null inside the normal range. */
  gap: string | null;
}

/** The normal range takes the middle of the line, whatever the test. That is why two lines cannot be compared. */
const BAND = { start: 36, end: 64 };
const EDGE = 3;

const decimalsOf = (value: number) => String(value).split('.')[1]?.length ?? 0;
const NUMBER = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 6 });
const describeGap = (value: number, limit: number, side: string) => {
  const digits = Math.max(decimalsOf(value), decimalsOf(limit));
  return `${NUMBER.format(Number(Math.abs(value - limit).toFixed(digits)))} ${side} normal`;
};

/** Null when there is nothing to draw: words instead of a number, or no normal range for this patient. */
export function placeOnScale(range: StructuredNormalRange | null | undefined, value: string, sex?: SexEnum): ResultScale | null {
  const measured = parseResultNumber(value);
  const { min, max } = limitsFor(range, sex) ?? {};
  if (measured === null || (min === undefined && max === undefined)) return null;

  const bandStart = min === undefined ? 0 : BAND.start;
  const bandEnd = max === undefined ? 100 : BAND.end;
  const low = min ?? 0;
  // With one limit there is no width to measure by, so the limit itself is the measure.
  const width = (max ?? low * 2) - low || Math.abs(low) || 1;
  const position = bandStart + ((measured - low) / width) * ((max === undefined ? BAND.end : bandEnd) - bandStart);

  return {
    position: Math.min(100 - EDGE, Math.max(EDGE, position)),
    bandStart,
    bandEnd,
    gap: min !== undefined && measured < min ? describeGap(measured, min, 'below') : max !== undefined && measured > max ? describeGap(measured, max, 'above') : null,
  };
}
