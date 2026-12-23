'use client';

import { useId } from 'react';
import { Controller, type FieldValues } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { FormFieldLayout } from '../form-field-layout';
import type { FormFieldProps } from '../form-field-layout/form-field-layout.interface';

interface ColorFieldProps<TValues extends FieldValues> extends FormFieldProps<TValues> {
  presets: readonly { value: string; label: string }[];
}

/** A colour: a few ready choices, or any other through the browser's colour picker. */
export function ColorField<TValues extends FieldValues>({ name, control, label, required, hint, className, presets }: ColorFieldProps<TValues>) {
  const inputId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormFieldLayout inputId={inputId} label={label} required={required} hint={hint} error={fieldState.error?.message} className={className}>
          <div className="flex flex-wrap items-center gap-2">
            {presets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => field.onChange(preset.value)}
                aria-label={preset.label}
                aria-pressed={field.value === preset.value}
                title={preset.label}
                className={cn('w-8 h-8 rounded-md', field.value === preset.value && 'ring-2 ring-offset-2 ring-primary')}
                style={{ backgroundColor: preset.value }}
              />
            ))}
            <input
              id={inputId}
              type="color"
              name={field.name}
              ref={field.ref}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              title="Another colour"
              className="w-10 h-8 rounded-md border border-input bg-background cursor-pointer"
            />
          </div>
        </FormFieldLayout>
      )}
    />
  );
}
