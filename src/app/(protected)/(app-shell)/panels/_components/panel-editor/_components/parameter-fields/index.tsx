'use client';
'use no memo';

import { ArrowUp, Trash2 } from 'lucide-react';
import { useFieldArray, useWatch, type Control } from 'react-hook-form';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { splitByAge } from '@/lib/age-ranges';
import { EMPTY_AGE_ROW, toAgeRows } from '../../panel-editor.age-rows';
import { readRange, type PanelEditorValues } from '../../panel-editor.schema';
import { AgeRangeFields } from './_components/age-range-fields';

interface ParameterFieldsProps {
  control: Control<PanelEditorValues>;
  path: `sections.${number}.parameters.${number}`;
  /** Missing on the first row. */
  onMoveUp?: () => void;
  onRemove: () => void;
}

const INPUT_TYPE_OPTIONS = [
  { value: 'NUMBER', label: 'Number' },
  { value: 'TEXT', label: 'Text' },
  { value: 'DROPDOWN', label: 'Choose from a list' },
];
/** Offered only where it is already used: grids have no editor yet. */
const GRID_OPTION = { value: 'GRID', label: 'Grid' };

export function ParameterFields({ control, path, onMoveUp, onRemove }: ParameterFieldsProps) {
  const parameter = useWatch({ control, name: path });
  const { fields: ageRows, append, remove, replace } = useFieldArray({ control, name: `${path}.ageRows` });
  const { inputType } = parameter;
  const hasAgeRows = inputType === 'NUMBER' && ageRows.length > 0;

  const addAgeRanges = () => {
    const range = readRange(parameter);
    replace(toAgeRows(splitByAge(range === 'invalid' ? null : range)));
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-12 gap-3 py-3 items-start">
      <TextField control={control} name={`${path}.name`} label="Parameter" className="col-span-2 md:col-span-3" required />
      <TextField control={control} name={`${path}.unit`} label="Unit" className="md:col-span-2" />
      <SelectField
        control={control}
        name={`${path}.inputType`}
        label="Result is a"
        options={inputType === 'GRID' ? [...INPUT_TYPE_OPTIONS, GRID_OPTION] : INPUT_TYPE_OPTIONS}
        className="md:col-span-2"
      />
      {hasAgeRows ? (
        <p className="col-span-2 md:col-span-3 md:pt-6 text-sm text-muted-foreground">Normal range by age, below</p>
      ) : (
        <TextField
          control={control}
          name={`${path}.referenceText`}
          label="Normal range"
          placeholder={inputType === 'NUMBER' ? '4 - 10' : 'Negative'}
          className="col-span-2 md:col-span-3"
        />
      )}
      <div className="col-span-2 flex justify-end md:col-span-2 md:pt-6.5">
        <Button type="button" variant="ghost" size="icon" onClick={onMoveUp} disabled={!onMoveUp} aria-label="Move up" title="Move up">
          <ArrowUp className="w-4 h-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label="Remove parameter" title="Remove">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      {hasAgeRows && (
        <AgeRangeFields
          control={control}
          path={`${path}.ageRows`}
          rowIds={ageRows.map(({ id }) => id)}
          onAdd={() => append(EMPTY_AGE_ROW)}
          onRemove={remove}
        />
      )}
      {inputType === 'NUMBER' && !hasAgeRows && (
        <>
          <NumberField
            control={control}
            name={`${path}.criticalLow`}
            label="Critical at or below"
            step="any"
            className="md:col-start-4 md:col-span-4"
          />
          <NumberField control={control} name={`${path}.criticalHigh`} label="Critical at or above" step="any" className="md:col-span-4" />
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={addAgeRanges}
            disabled={readRange(parameter) === 'invalid'}
            className="col-span-2 md:col-start-4 md:col-span-9 justify-self-start px-0"
          >
            Add range for another age
          </Button>
        </>
      )}
      {inputType === 'DROPDOWN' && (
        <TextField
          control={control}
          name={`${path}.choices`}
          label="Choices, separated by commas"
          placeholder="Negative, Positive"
          className="col-span-2 md:col-span-12"
          required
        />
      )}
    </div>
  );
}
