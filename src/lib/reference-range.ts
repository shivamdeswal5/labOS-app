import type { StructuredNormalRange } from '@/features/panels/panels.interface';

const formatInterval = ({ min, max }: { min?: number; max?: number }): string => {
  if (min !== undefined && max !== undefined) return `${min} - ${max}`;
  if (max !== undefined) return `≤ ${max}`;
  return min === undefined ? '' : `≥ ${min}`;
};

/** The range as one line of text. Ranges by age do not fit in one line. */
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
