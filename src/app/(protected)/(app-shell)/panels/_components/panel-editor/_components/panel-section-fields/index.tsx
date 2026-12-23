'use client';
'use no memo';

import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, type Control } from 'react-hook-form';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { EMPTY_PARAMETER } from '../../panel-editor.formatter';
import type { PanelEditorValues } from '../../panel-editor.schema';
import { ParameterFields } from '../parameter-fields';

interface PanelSectionFieldsProps {
  control: Control<PanelEditorValues>;
  index: number;
  onRemove: () => void;
}

/** One heading of the report with the parameters printed under it. */
export function PanelSectionFields({ control, index, onRemove }: PanelSectionFieldsProps) {
  const { fields: parameters, append, remove, swap } = useFieldArray({ control, name: `sections.${index}.parameters` });

  return (
    <section className="p-4 bg-card rounded-xl border border-border shadow-sm space-y-3">
      <div className="flex items-end gap-2">
        <TextField control={control} name={`sections.${index}.name`} label="Heading on the report" className="flex-1" required />
        {/* Only an empty heading can go, so a click never drops a whole list of parameters. */}
        {parameters.length === 0 && (
          <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label="Remove heading">
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
      <div className="divide-y divide-border">
        {parameters.map((parameter, parameterIndex) => (
          <ParameterFields
            key={parameter.id}
            control={control}
            path={`sections.${index}.parameters.${parameterIndex}`}
            onMoveUp={parameterIndex > 0 ? () => swap(parameterIndex, parameterIndex - 1) : undefined}
            onRemove={() => remove(parameterIndex)}
          />
        ))}
      </div>
      <Button type="button" variant="outline" size="sm" onClick={() => append(EMPTY_PARAMETER)} className="gap-1.5">
        <Plus className="w-3.5 h-3.5" />
        Add a parameter
      </Button>
    </section>
  );
}
