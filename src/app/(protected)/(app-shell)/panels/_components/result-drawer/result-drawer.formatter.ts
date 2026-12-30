import type { AgeRange, MasterParameter, StructuredNormalRange } from '@/features/panels/panels.interface';
import type { ResultRequest } from '../../test-sections';
import { rangesOf } from '../../tests.formatter';
import { EMPTY_AGE_ROW, toAgeRanges, toAgeRows } from './range-rows';
import { splitChoices, type ResultValues } from './result-drawer.schema';

export const toResultValues = (parameter: MasterParameter | undefined, heading: string): ResultValues => ({
  name: parameter?.name ?? '',
  unit: parameter?.unit ?? '',
  heading,
  inputType: parameter?.inputType ?? 'NUMBER',
  ranges: parameter ? toAgeRows(rangesOf(parameter.normalRange)) : [EMPTY_AGE_ROW],
  choices: (parameter?.options ?? []).join(', '),
  usual: parameter?.normalRange?.type === 'text' ? (parameter.normalRange.text ?? '') : '',
});

const isWhole = (range: AgeRange): range is AgeRange & { min: number; max: number } => range.min !== undefined && range.max !== undefined;

/** The simplest form that says the same: one range, one for each sex, or a list by age. */
export function toNormalRange({ inputType, ranges, usual }: Pick<ResultValues, 'inputType' | 'ranges' | 'usual'>): StructuredNormalRange | null {
  if (inputType !== 'NUMBER') return usual ? { type: 'text', text: usual } : null;

  const rows = toAgeRanges(ranges);
  const isForEveryAge = rows.every(({ from, to }) => !from && !to);
  if (rows.length === 0) return null;
  if (isForEveryAge && rows.length === 1 && !rows[0].sex) {
    const [{ min, max, panicLow, panicHigh }] = rows;
    return { type: 'numeric', min, max, panicLow, panicHigh };
  }
  const [male, female] = [rows.find(({ sex }) => sex === 'MALE'), rows.find(({ sex }) => sex === 'FEMALE')];
  if (isForEveryAge && rows.length === 2 && male && female && isWhole(male) && isWhole(female) && male.panicLow === female.panicLow && male.panicHigh === female.panicHigh) {
    return {
      type: 'gender_specific',
      male: { min: male.min, max: male.max },
      female: { min: female.min, max: female.max },
      panicLow: male.panicLow,
      panicHigh: male.panicHigh,
    };
  }
  return { type: 'by_age', ages: rows };
}

export const toResultRequest = (values: ResultValues, saved?: MasterParameter): ResultRequest => {
  const choices = values.inputType === 'DROPDOWN' ? splitChoices(values.choices) : [];
  return {
    id: saved?.id,
    name: values.name,
    nameLocal: saved?.nameLocal ?? null,
    unit: values.unit || null,
    inputType: values.inputType,
    options: choices.length > 0 ? choices : null,
    method: saved?.method ?? null,
    normalRange: toNormalRange(values),
  };
};
