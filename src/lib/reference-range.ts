import type { StructuredNormalRange } from '@/features/panels/panels.interface';

const NUMBER = '(-?\\d+(?:\\.\\d+)?)';
const INTERVAL = `${NUMBER}\\s*(?:-|–|to)\\s*${NUMBER}`;
const BETWEEN = new RegExp(`^${INTERVAL}$`, 'i');
const AT_MOST = new RegExp(`^(?:<=?|≤)\\s*${NUMBER}$`);
const AT_LEAST = new RegExp(`^(?:>=?|≥)\\s*${NUMBER}$`);
const BY_SEX = new RegExp(`^M:?\\s*${INTERVAL}\\s*[/|,;]\\s*F:?\\s*${INTERVAL}$`, 'i');

const formatInterval = ({ min, max }: { min?: number; max?: number }): string => {
  if (min !== undefined && max !== undefined) return `${min} - ${max}`;
  if (max !== undefined) return `≤ ${max}`;
  return min === undefined ? '' : `≥ ${min}`;
};

/** The range as one line of text that `parseReferenceRange` reads back. Ranges by age do not fit in one line. */
export function formatReferenceRange(range: StructuredNormalRange | null | undefined): string {
  if (!range) return '';
  if (range.type === 'text') return range.text ?? '';
  if (range.type === 'gender_specific') {
    return range.male && range.female
      ? `M: ${range.male.min} - ${range.male.max} / F: ${range.female.min} - ${range.female.max}`
      : '';
  }
  return formatInterval(range);
}

/**
 * Reads what the lab typed. Returns 'invalid' for a number parameter when no numbers can be read from it:
 * saving it as plain text would mark every patient's result as abnormal.
 */
export function parseReferenceRange(text: string, isNumeric: boolean): StructuredNormalRange | null | 'invalid' {
  const typed = text.trim();
  if (!typed) return null;
  if (!isNumeric) return { type: 'text', text: typed };

  const between = BETWEEN.exec(typed);
  if (between) {
    const [min, max] = [Number(between[1]), Number(between[2])];
    return min <= max ? { type: 'numeric', min, max } : 'invalid';
  }
  const atMost = AT_MOST.exec(typed);
  if (atMost) return { type: 'numeric', max: Number(atMost[1]) };
  const atLeast = AT_LEAST.exec(typed);
  if (atLeast) return { type: 'numeric', min: Number(atLeast[1]) };

  const bySex = BY_SEX.exec(typed);
  if (bySex) {
    const [maleMin, maleMax, femaleMin, femaleMax] = bySex.slice(1).map(Number);
    if (maleMin > maleMax || femaleMin > femaleMax) return 'invalid';
    return {
      type: 'gender_specific',
      male: { min: maleMin, max: maleMax },
      female: { min: femaleMin, max: femaleMax },
    };
  }
  return 'invalid';
}

export interface CriticalLimits {
  criticalLow?: number;
  criticalHigh?: number;
}

/** The range with these critical limits instead of its own. They also work alone, for a test without a normal range. */
export function withCriticalLimits(range: StructuredNormalRange | null, { criticalLow, criticalHigh }: CriticalLimits): StructuredNormalRange | null {
  if (!range && criticalLow === undefined && criticalHigh === undefined) return null;
  return { ...(range ?? { type: 'numeric' }), panicLow: criticalLow, panicHigh: criticalHigh };
}

/** What is wrong with the critical limits. A limit inside the normal range would raise alarms for healthy patients. */
export function findCriticalLimitErrors(range: StructuredNormalRange | null, { criticalLow, criticalHigh }: CriticalLimits) {
  const normalRanges = range?.type === 'gender_specific' ? [range.male, range.female] : [range];
  const isAnyNormalBelow = criticalLow !== undefined && normalRanges.some((normal) => normal?.min !== undefined && normal.min < criticalLow);
  const isAnyNormalAbove = criticalHigh !== undefined && normalRanges.some((normal) => normal?.max !== undefined && normal.max > criticalHigh);
  const isCrossed = criticalLow !== undefined && criticalHigh !== undefined && criticalLow >= criticalHigh;

  return {
    criticalLow: isAnyNormalBelow ? 'Must not be above the start of the normal range' : undefined,
    criticalHigh: isAnyNormalAbove ? 'Must not be below the end of the normal range' : isCrossed ? 'Must be above critical low' : undefined,
  };
}
