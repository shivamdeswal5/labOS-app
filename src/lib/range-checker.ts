import type { SexEnum } from '@/features/patients/patients.interface';
import type { NormalRangeType, StructuredNormalRange } from '@/features/reports/reports.interface';
import { parseResultNumber } from '@/lib/result-number';
import { matchesTextRange } from '@/lib/text-range';

/** NOT_CHECKED: there is no range that applies, or the value is not a number. It must never read as normal. */
export type RangeEvaluationStatus = 'NORMAL' | 'LOW' | 'HIGH' | 'ABNORMAL' | 'PANIC' | 'EMPTY' | 'NOT_CHECKED';

export type RangeBadgeLabel = 'Normal' | 'Low' | 'High' | 'Critical low' | 'Critical high' | 'Outside normal' | 'Not checked' | 'Empty';

export interface RangeEvaluationResult {
  isOutOfRange: boolean;
  status: RangeEvaluationStatus;
  formattedRange: string;
  badgeLabel: RangeBadgeLabel;
}

interface RangeLimits {
  min?: number;
  max?: number;
}

type Verdict = Pick<RangeEvaluationResult, 'status' | 'badgeLabel'>;

/** How one kind of range is compared and printed. The backend decides the saved flag by the same rules (NormalRange). */
interface RangeStrategy {
  evaluate: (range: StructuredNormalRange, value: string, sex?: SexEnum) => Verdict;
  format: (range: StructuredNormalRange, sex?: SexEnum) => string;
}

export const NO_RANGE_TEXT = 'Not Specified';
const OUT_OF_RANGE: readonly RangeEvaluationStatus[] = ['LOW', 'HIGH', 'ABNORMAL', 'PANIC'];

const NORMAL: Verdict = { status: 'NORMAL', badgeLabel: 'Normal' };
const NOT_CHECKED: Verdict = { status: 'NOT_CHECKED', badgeLabel: 'Not checked' };

/** The limits for this patient: none for a text range, or when a range by sex has none for theirs. */
export function limitsFor(range: StructuredNormalRange | null | undefined, sex?: SexEnum): RangeLimits | undefined {
  if (range?.type === 'numeric') return { min: range.min, max: range.max };
  if (range?.type !== 'gender_specific') return undefined;
  if (sex === 'FEMALE') return range.female;
  return sex === 'MALE' ? range.male : undefined;
}

function evaluateNumber(range: StructuredNormalRange, value: string, sex?: SexEnum): Verdict {
  const measured = parseResultNumber(value);
  if (measured === null) return NOT_CHECKED;

  // Critical limits come first and hold for every patient, also when no range fits their sex.
  if (range.panicLow !== undefined && measured <= range.panicLow) return { status: 'PANIC', badgeLabel: 'Critical low' };
  if (range.panicHigh !== undefined && measured >= range.panicHigh) return { status: 'PANIC', badgeLabel: 'Critical high' };

  const { min, max } = limitsFor(range, sex) ?? {};
  if (min === undefined && max === undefined) return NOT_CHECKED;
  if (min !== undefined && measured < min) return { status: 'LOW', badgeLabel: 'Low' };
  if (max !== undefined && measured > max) return { status: 'HIGH', badgeLabel: 'High' };
  return NORMAL;
}

function formatLimits({ min, max }: RangeLimits): string {
  if (min !== undefined && max !== undefined) return `${min} – ${max}`;
  if (min !== undefined) return `≥ ${min}`;
  return max === undefined ? NO_RANGE_TEXT : `≤ ${max}`;
}

function formatBySex(range: StructuredNormalRange, sex?: SexEnum): string {
  const limits = limitsFor(range, sex);
  if (limits) return formatLimits(limits);
  const { male, female } = range;
  return male && female ? `M: ${male.min}–${male.max} | F: ${female.min}–${female.max}` : NO_RANGE_TEXT;
}

function evaluateText({ text }: StructuredNormalRange, value: string): Verdict {
  if (!text) return NOT_CHECKED;
  return matchesTextRange(text, value) ? NORMAL : { status: 'ABNORMAL', badgeLabel: 'Outside normal' };
}

/** A new kind of range does not compile until it is added here. */
const STRATEGIES: Record<NormalRangeType, RangeStrategy> = {
  numeric: { evaluate: evaluateNumber, format: formatLimits },
  gender_specific: { evaluate: evaluateNumber, format: formatBySex },
  text: { evaluate: evaluateText, format: ({ text }) => text || NO_RANGE_TEXT },
};

/** Compares a typed result with the range that applies to the patient. */
export function evaluateNormalRange(
  range: StructuredNormalRange | null | undefined,
  value: string,
  patientSex?: SexEnum,
): RangeEvaluationResult {
  const strategy = range ? STRATEGIES[range.type] : undefined;
  const formattedRange = range && strategy ? strategy.format(range, patientSex) : NO_RANGE_TEXT;
  const typed = value.trim();
  if (!typed) return { status: 'EMPTY', badgeLabel: 'Empty', isOutOfRange: false, formattedRange };

  const verdict = range && strategy ? strategy.evaluate(range, typed, patientSex) : NOT_CHECKED;
  return { ...verdict, isOutOfRange: OUT_OF_RANGE.includes(verdict.status), formattedRange };
}
