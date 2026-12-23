import type { AgeLimit, AgeRange, StructuredNormalRange } from '@/features/panels/panels.interface';

/** A row of the editor. The errors belong to its fields. */
export interface AgeRangeError {
  index: number;
  field: 'from' | 'to' | 'min' | 'max' | 'panicLow' | 'panicHigh';
  message: string;
}

const DAYS_IN: Record<AgeLimit['unit'], number> = { days: 1, months: 365.25 / 12, years: 365.25 };
const inDays = ({ value, unit }: AgeLimit) => value * DAYS_IN[unit];
const startOf = ({ from }: AgeRange) => (from ? inDays(from) : 0);
const endOf = ({ to }: AgeRange) => (to ? inDays(to) : Infinity);

const describeAge = ({ value, unit }: AgeLimit) => `${value} ${value === 1 ? unit.slice(0, -1) : unit}`;

/** What stops these ranges from being saved. The backend refuses the same (`findAgeRangeProblem`). */
export function findAgeRangeErrors(ages: AgeRange[]): AgeRangeError[] {
  return ages.flatMap((range, index) => {
    const { min, max, panicLow, panicHigh } = range;
    const errors: AgeRangeError[] = [];
    const report = (field: AgeRangeError['field'], message: string) => errors.push({ index, field, message });

    if (startOf(range) >= endOf(range)) report('to', 'Must be above the starting age');
    if ([min, max, panicLow, panicHigh].every((limit) => limit === undefined)) report('min', 'Enter at least one limit');
    if (min !== undefined && max !== undefined && min > max) report('max', 'Must not be below the lowest value');
    if (panicLow !== undefined && min !== undefined && panicLow > min) report('panicLow', 'Must not be above the lowest normal value');
    if (panicHigh !== undefined && max !== undefined && panicHigh < max) report('panicHigh', 'Must not be below the highest normal value');
    if (panicLow !== undefined && panicHigh !== undefined && panicLow >= panicHigh) report('panicHigh', 'Must be above critical low');

    const isOverlapping = ages
      .slice(0, index)
      .some((other) => (!other.sex || !range.sex || other.sex === range.sex) && startOf(range) < endOf(other) && startOf(other) < endOf(range));
    if (isOverlapping) report('from', 'These ages overlap with a range above');
    return errors;
  });
}

/** Ages without a range, such as "Female: birth to 18 years". Allowed, but results at these ages are not checked. */
export function findAgeGaps(ages: AgeRange[]): string[] {
  const gapsFor = (sex: 'MALE' | 'FEMALE') => {
    const sorted = ages.filter((range) => !range.sex || range.sex === sex).sort((a, b) => startOf(a) - startOf(b));
    const gaps: string[] = [];
    let coveredTo: AgeLimit | undefined = { value: 0, unit: 'days' };
    for (const { from, to } of sorted) {
      if (!coveredTo) break;
      // Less than a day apart is only the rounding of months: "30 days" and "1 month" touch.
      if (from && inDays(from) - inDays(coveredTo) >= 1) {
        gaps.push(`${coveredTo.value === 0 ? 'birth' : describeAge(coveredTo)} to ${describeAge(from)}`);
      }
      coveredTo = to;
    }
    if (coveredTo) gaps.push(coveredTo.value === 0 ? 'every age' : `${describeAge(coveredTo)} and over`);
    return gaps;
  };

  const [male, female] = [gapsFor('MALE'), gapsFor('FEMALE')];
  if (male.join() === female.join()) return male;
  return [...male.map((gap) => `Male: ${gap}`), ...female.map((gap) => `Female: ${gap}`)];
}

const ADULT_FROM: AgeLimit = { value: 18, unit: 'years' };

/** The first rows when a lab splits a range by age: what it had becomes the adult range, with an empty one for children. */
export function splitByAge(range: StructuredNormalRange | null): AgeRange[] {
  const children: AgeRange = { to: ADULT_FROM };
  if (!range || range.type === 'text') return [children];
  const { min, max, male, female, panicLow, panicHigh } = range;
  if (range.type === 'gender_specific') {
    return [
      children,
      { sex: 'MALE', from: ADULT_FROM, ...male, panicLow, panicHigh },
      { sex: 'FEMALE', from: ADULT_FROM, ...female, panicLow, panicHigh },
    ];
  }
  return [children, { from: ADULT_FROM, min, max, panicLow, panicHigh }];
}
