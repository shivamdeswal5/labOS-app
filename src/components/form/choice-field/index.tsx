'use client';

import { useId } from 'react';
import { Controller, type FieldValues } from 'react-hook-form';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { errorIdFor } from '../form-field-layout';
import type { FormFieldProps } from '../form-field-layout/form-field-layout.interface';

interface ChoiceFieldProps<TValues extends FieldValues> extends Omit<FormFieldProps<TValues>, 'label' | 'hint' | 'required'> {
  label: string;
  options: readonly { value: string; label: string }[];
  /** The heading above already says it. */
  isLabelHidden?: boolean;
}

/** One of a few short options, side by side. */
export function ChoiceField<TValues extends FieldValues>({ name, control, label, options, isLabelHidden, className }: ChoiceFieldProps<TValues>) {
  const groupId = useId();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <div className={className} aria-describedby={fieldState.error ? errorIdFor(groupId) : undefined}>
          {!isLabelHidden && <p className="mb-1.5 text-sm font-semibold">{label}</p>}
          <ChoiceGroup label={label} options={options} value={field.value} onChange={field.onChange} />
          {fieldState.error && (
            <p id={errorIdFor(groupId)} role="alert" className="mt-1.5 text-sm text-destructive">
              {fieldState.error.message}
            </p>
          )}
        </div>
      )}
    />
  );
}
