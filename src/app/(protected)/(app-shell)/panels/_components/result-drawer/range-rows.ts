import { z } from 'zod';
import type { AgeLimit, AgeRange } from '@/features/panels/panels.interface';

const AGE = z.number().int('Whole numbers only').min(0, 'Cannot be negative').max(1000, 'Too high').optional();
const LIMIT = z.number().optional();
const UNIT = z.enum(['days', 'months', 'years']);

/** One age group as typed. An empty sex is both, an empty "from" is birth and an empty "to" has no end. */
export const ageRowSchema = z.object({
  sex: z.enum(['', 'MALE', 'FEMALE']),
  from: AGE,
  fromUnit: UNIT,
  to: AGE,
  toUnit: UNIT,
  min: LIMIT,
  max: LIMIT,
  panicLow: LIMIT,
  panicHigh: LIMIT,
});

export type AgeRow = z.infer<typeof ageRowSchema>;

export const EMPTY_AGE_ROW: AgeRow = { sex: '', fromUnit: 'years', toUnit: 'years' };

const toLimit = (value: number | undefined, unit: AgeLimit['unit']) => (value === undefined ? undefined : { value, unit });

export const toAgeRanges = (rows: AgeRow[]): AgeRange[] =>
  rows.map(({ sex, from, fromUnit, to, toUnit, ...limits }) => ({
    ...limits,
    sex: sex || undefined,
    from: toLimit(from, fromUnit),
    to: toLimit(to, toUnit),
  }));

export const toAgeRows = (ranges: AgeRange[]): AgeRow[] =>
  ranges.map(({ sex, from, to, min, max, panicLow, panicHigh }) => ({
    sex: sex ?? '',
    from: from?.value,
    fromUnit: from?.unit ?? 'years',
    to: to?.value,
    toUnit: to?.unit ?? 'years',
    min,
    max,
    panicLow,
    panicHigh,
  }));
