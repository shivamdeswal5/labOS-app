'use client';
'use no memo';

import { Plus } from 'lucide-react';
import { useFieldArray, useWatch, type Control } from 'react-hook-form';
import { ChoiceField } from '@/components/form/choice-field';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { Button } from '@/components/ui/button';
import { findAgeGaps } from '@/lib/age-ranges';
import { EMPTY_AGE_ROW, toAgeRanges } from '../../range-rows';
import type { ResultValues } from '../../result-drawer.schema';

const SEX_OPTIONS = [
  { value: '', label: 'Everyone' },
  { value: 'FEMALE', label: 'Women' },
  { value: 'MALE', label: 'Men' },
];
const UNIT_OPTIONS = [
  { value: 'days', label: 'days' },
  { value: 'months', label: 'months' },
  { value: 'years', label: 'years' },
];

/** The normal numbers for each group of patients, with the numbers at which the doctor is phoned. */
export function RangeFields({ control }: { control: Control<ResultValues> }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'ranges' });
  const gaps = findAgeGaps(toAgeRanges(useWatch({ control, name: 'ranges' })));

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1.5 text-sm font-semibold">Normal range</legend>
      {fields.map(({ id }, index) => (
        <div key={id} className="space-y-3 rounded-2xl bg-secondary p-4">
          <ChoiceField control={control} name={`ranges.${index}.sex`} label={`For whom, range ${index + 1}`} isLabelHidden options={SEX_OPTIONS} />
          <div className="grid grid-cols-2 items-start gap-3">
            <NumberField control={control} name={`ranges.${index}.min`} label="Normal from" step="any" />
            <NumberField control={control} name={`ranges.${index}.max`} label="Normal to" step="any" />
            <NumberField control={control} name={`ranges.${index}.panicLow`} label="Critical at or below" step="any" />
            <NumberField control={control} name={`ranges.${index}.panicHigh`} label="Critical at or above" step="any" />
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-1.5">
              <NumberField control={control} name={`ranges.${index}.from`} label="From age" min={0} step={1} placeholder="Birth" />
              <SelectField control={control} name={`ranges.${index}.fromUnit`} label="In" options={UNIT_OPTIONS} />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-1.5">
              <NumberField control={control} name={`ranges.${index}.to`} label="Under age" min={0} step={1} placeholder="Any" />
              <SelectField control={control} name={`ranges.${index}.toUnit`} label="In" options={UNIT_OPTIONS} />
            </div>
          </div>
          <Button type="button" variant="link" size="sm" onClick={() => remove(index)} className="px-0 text-destructive">
            Remove this range
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => append(EMPTY_AGE_ROW)}>
        <Plus className="size-4.5" />
        {fields.length === 0 ? 'Add a normal range' : 'Add a range for others'}
      </Button>
      {gaps.length > 0 && (
        <p role="status" className="rounded-[14px] bg-caution-wash px-4 py-3 text-caution">
          No range for: {gaps.join('; ')}. Their results show “Not checked” and nobody is warned.
        </p>
      )}
    </fieldset>
  );
}
