'use client';

import { useId } from 'react';
import { Controller, type FieldValues } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { describedByFor, FormFieldLayout } from '../form-field-layout';
import type { NumberFieldProps } from './number-field.interface';

export function NumberField<TValues extends FieldValues>({
  name,
  control,
  label,
  required,
  hint,
  className,
  inputClassName,
  inputMode = 'decimal',
  ...inputProps
}: NumberFieldProps<TValues>) {
  const inputId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        return (
          <FormFieldLayout inputId={inputId} label={label} required={required} hint={hint} error={error} className={className}>
            <Input
              {...inputProps}
              id={inputId}
              type="number"
              inputMode={inputMode}
              name={field.name}
              ref={field.ref}
              value={field.value ?? ''}
              onChange={(event) => field.onChange(event.target.value === '' ? undefined : event.target.valueAsNumber)}
              onBlur={field.onBlur}
              disabled={field.disabled || inputProps.disabled}
              aria-invalid={Boolean(error)}
              aria-describedby={describedByFor(inputId, Boolean(hint), Boolean(error))}
              className={inputClassName}
            />
          </FormFieldLayout>
        );
      }}
    />
  );
}
