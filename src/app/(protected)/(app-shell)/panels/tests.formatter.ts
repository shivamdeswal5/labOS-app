import type { AgeLimit, AgeRange, MasterPanel, StructuredNormalRange } from '@/features/panels/panels.interface';
import { formatDuration } from '@/lib/formatters';

export interface TestGroup {
  title: string;
  tests: MasterPanel[];
}

/** By department, in the order of the lab's list. Tests that are not offered now come last. */
export function groupTests(tests: MasterPanel[], searchText: string): TestGroup[] {
  const term = searchText.trim().toLowerCase();
  const matching = tests.filter(({ name, code, category }) => `${name} ${code ?? ''} ${category}`.toLowerCase().includes(term));
  const offered = matching.filter(({ isOffered }) => isOffered);
  return [
    ...[...new Set(offered.map(({ category }) => category))].map((title) => ({ title, tests: offered.filter(({ category }) => category === title) })),
    { title: 'Not offered now', tests: matching.filter(({ isOffered }) => !isOffered) },
  ].filter((group) => group.tests.length > 0);
}

export const describeReadyTime = ({ tatMinutes }: Pick<MasterPanel, 'tatMinutes'>): string =>
  tatMinutes === null ? 'No time set' : `Ready in ${formatDuration(tatMinutes)}`;

export interface RangeLine {
  text: string;
  /** For whom. Empty: everyone. */
  who: string;
}

const formatLimit = (value: number) => value.toLocaleString('en-IN', { maximumFractionDigits: 6 });

function describeLimits({ min, max }: { min?: number; max?: number }): string {
  if (min !== undefined && max !== undefined) return `${formatLimit(min)} to ${formatLimit(max)}`;
  if (max !== undefined) return `up to ${formatLimit(max)}`;
  return min === undefined ? 'No normal range' : `from ${formatLimit(min)}`;
}

const describeAge = ({ value, unit }: AgeLimit) => `${value} ${value === 1 ? unit.slice(0, -1) : unit}`;

function describeWho({ sex, from, to }: AgeRange): string {
  const person = sex ? { MALE: 'Men', FEMALE: 'Women' }[sex] : '';
  if (from && to) return [person, `${from.unit === to.unit ? from.value : describeAge(from)} to ${describeAge(to)}`].filter(Boolean).join(', ');
  if (from) return [person, `from ${describeAge(from)}`].filter(Boolean).join(', ');
  return [person, to && `under ${describeAge(to)}`].filter(Boolean).join(', ');
}

/** One range per person and age, whatever way it was saved. */
export function rangesOf(range: StructuredNormalRange | null): AgeRange[] {
  if (!range || range.type === 'text') return [];
  const { type, min, max, male, female, ages = [], panicLow, panicHigh } = range;
  if (type === 'by_age') return ages;
  if (type === 'gender_specific') {
    return [
      { sex: 'FEMALE', ...female, panicLow, panicHigh },
      { sex: 'MALE', ...male, panicLow, panicHigh },
    ];
  }
  return [{ min, max, panicLow, panicHigh }];
}

export function describeRanges(range: StructuredNormalRange | null): RangeLine[] {
  if (range?.type === 'text') return [{ text: range.text ?? '', who: '' }];
  const ranges = rangesOf(range);
  return ranges.length > 0 ? ranges.map((line) => ({ text: describeLimits(line), who: describeWho(line) })) : [{ text: 'No normal range', who: '' }];
}

/** "Critical at 7 or less, or 20 or more". One line for each different pair of limits. */
export function describeCriticalLimits(range: StructuredNormalRange | null): string[] {
  const lines = rangesOf(range).flatMap(({ panicLow, panicHigh, ...who }) => {
    const limits = [panicLow !== undefined && `${formatLimit(panicLow)} or less`, panicHigh !== undefined && `${formatLimit(panicHigh)} or more`].filter(Boolean);
    return limits.length > 0 ? [{ limits: `Critical at ${limits.join(', or ')}`, who: describeWho(who) }] : [];
  });
  const different = [...new Set(lines.map(({ limits }) => limits))];
  return different.length === 1 ? different : lines.map(({ limits, who }) => (who ? `${limits} (${who})` : limits));
}
