import type { StructuredNormalRange } from '@/features/panels/panels.interface';

const NUMBER = '(-?\\d+(?:\\.\\d+)?)';
const INTERVAL = `${NUMBER}\\s*(?:-|–|to)\\s*${NUMBER}`;
const BETWEEN = new RegExp(`^${INTERVAL}$`, 'i');
const AT_MOST = new RegExp(`^(?:<=?|≤)\\s*${NUMBER}$`);
const AT_LEAST = new RegExp(`^(?:>=?|≥)\\s*${NUMBER}$`);
const BY_SEX = new RegExp(`^M:?\\s*${INTERVAL}\\s*[/|,;]\\s*F:?\\s*${INTERVAL}$`, 'i');

/** The range as one line of text that `parseReferenceRange` reads back. */
export function formatReferenceRange(range: StructuredNormalRange | null | undefined): string {
  if (!range) return '';
  if (range.type === 'text') return range.text ?? '';
  if (range.type === 'gender_specific') {
    return range.male && range.female
      ? `M: ${range.male.min} - ${range.male.max} / F: ${range.female.min} - ${range.female.max}`
      : '';
  }
  if (range.min !== undefined && range.max !== undefined) return `${range.min} - ${range.max}`;
  if (range.max !== undefined) return `≤ ${range.max}`;
  if (range.min !== undefined) return `≥ ${range.min}`;
  return '';
}

/**
 * Reads what the lab typed. Returns 'invalid' for a number parameter when no numbers can be read from it:
 * saving it as plain text would mark every patient's result as abnormal.
 */
export function parseReferenceRange(
  text: string,
  isNumeric: boolean,
  previous?: StructuredNormalRange | null,
): StructuredNormalRange | null | 'invalid' {
  const typed = text.trim();
  if (!typed) return null;
  if (!isNumeric) return { type: 'text', text: typed };

  const critical = {
    ...(previous?.panicLow === undefined ? {} : { panicLow: previous.panicLow }),
    ...(previous?.panicHigh === undefined ? {} : { panicHigh: previous.panicHigh }),
  };
  const between = BETWEEN.exec(typed);
  if (between) {
    const [min, max] = [Number(between[1]), Number(between[2])];
    return min <= max ? { type: 'numeric', min, max, ...critical } : 'invalid';
  }
  const atMost = AT_MOST.exec(typed);
  if (atMost) return { type: 'numeric', max: Number(atMost[1]), ...critical };
  const atLeast = AT_LEAST.exec(typed);
  if (atLeast) return { type: 'numeric', min: Number(atLeast[1]), ...critical };

  const bySex = BY_SEX.exec(typed);
  if (bySex) {
    const [maleMin, maleMax, femaleMin, femaleMax] = bySex.slice(1).map(Number);
    if (maleMin > maleMax || femaleMin > femaleMax) return 'invalid';
    return {
      type: 'gender_specific',
      male: { min: maleMin, max: maleMax },
      female: { min: femaleMin, max: femaleMax },
      ...critical,
    };
  }
  return 'invalid';
}
