'use client';
'use no memo';

import { ArrowUp, Trash2 } from 'lucide-react';
import { useWatch, type Control } from 'react-hook-form';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import type { PanelEditorValues } from '../../panel-editor.schema';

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
  const inputType = useWatch({ control, name: `${path}.inputType` });

  return (
    <div className="grid grid-cols-2 md:grid-cols-12 gap-3 py-3 items-start">
      <TextField control={control} name={`${path}.name`} label="Parameter" className="col-span-2 md:col-span-4" required />
      <TextField control={control} name={`${path}.unit`} label="Unit" className="md:col-span-2" />
      <SelectField
        control={control}
        name={`${path}.inputType`}
        label="Result is a"
        options={inputType === 'GRID' ? [...INPUT_TYPE_OPTIONS, GRID_OPTION] : INPUT_TYPE_OPTIONS}
        className="md:col-span-2"
      />
      <TextField
        control={control}
        name={`${path}.referenceText`}
        label="Normal range"
        placeholder={inputType === 'NUMBER' ? '4 - 10' : 'Negative'}
        className="col-span-2 md:col-span-3"
      />
      <div className="col-span-2 md:col-span-1 flex md:pt-5 justify-end">
        <Button type="button" variant="ghost" size="icon" onClick={onMoveUp} disabled={!onMoveUp} aria-label="Move up">
          <ArrowUp className="w-4 h-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label="Remove parameter">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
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
