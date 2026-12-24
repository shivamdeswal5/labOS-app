'use client';
'use no memo';

import { Plus, Trash2 } from 'lucide-react';
import { useWatch, type Control } from 'react-hook-form';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { Button } from '@/components/ui/button';
import { findAgeGaps } from '@/lib/age-ranges';
import { toAgeRanges } from '../../../../panel-editor.age-rows';
import type { PanelEditorValues } from '../../../../panel-editor.schema';

interface AgeRangeFieldsProps {
  control: Control<PanelEditorValues>;
  path: `sections.${number}.parameters.${number}.ageRows`;
  rowIds: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
}

const SEX_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
];
const UNIT_OPTIONS = [
  { value: 'days', label: 'days' },
  { value: 'months', label: 'months' },
  { value: 'years', label: 'years' },
];

/** One row per age group. Removing the last row brings back the single range for all ages. */
export function AgeRangeFields({ control, path, rowIds, onAdd, onRemove }: AgeRangeFieldsProps) {
  const gaps = findAgeGaps(toAgeRanges(useWatch({ control, name: path })));

  return (
    <div className="col-span-2 md:col-span-12 rounded-lg border border-border bg-muted/20 p-3 space-y-3">
      <p className="text-sm font-semibold text-muted-foreground">
        Normal ranges by age. &ldquo;To&rdquo; is not included: 0 to 18 years ends the day before the 18th birthday.
      </p>
      {rowIds.map((rowId, index) => (
        <div key={rowId} className="grid grid-cols-2 items-start gap-x-3 gap-y-3 border-b border-border pb-4 sm:grid-cols-5">
          <SelectField control={control} name={`${path}.${index}.sex`} label="Sex" placeholder="Both" options={SEX_OPTIONS} className="col-span-2 sm:col-span-1" />
          <NumberField control={control} name={`${path}.${index}.from`} label="From age" min={0} step={1} placeholder="Birth" />
          <SelectField control={control} name={`${path}.${index}.fromUnit`} label="Unit" options={UNIT_OPTIONS} />
          <NumberField control={control} name={`${path}.${index}.to`} label="To age" min={0} step={1} placeholder="No end" />
          <SelectField control={control} name={`${path}.${index}.toUnit`} label="Unit" options={UNIT_OPTIONS} />
          <NumberField control={control} name={`${path}.${index}.min`} label="Lowest" step="any" />
          <NumberField control={control} name={`${path}.${index}.max`} label="Highest" step="any" />
          <NumberField control={control} name={`${path}.${index}.panicLow`} label="Critical at or below" step="any" />
          <NumberField control={control} name={`${path}.${index}.panicHigh`} label="Critical at or above" step="any" />
          <Button type="button" variant="ghost" size="icon" onClick={() => onRemove(index)} aria-label="Remove this age" title="Remove" className="self-end sm:justify-self-end">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={onAdd} className="gap-1.5">
        <Plus className="w-3.5 h-3.5" />
        Add range for another age
      </Button>
      {gaps.length > 0 && (
        <p role="status" className="text-sm text-caution">
          No range for: {gaps.join('; ')}. Results at these ages are shown as &ldquo;Not checked&rdquo; and send no alert.
        </p>
      )}
    </div>
  );
}
