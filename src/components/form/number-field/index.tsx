'use client';

import { useId } from 'react';
import { Controller, get, type FieldValues } from 'react-hook-form';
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
      render={({ field, fieldState, formState }) => {
        const error = fieldState.error?.message;
        // An emptied field holds `undefined`, and React Hook Form then hands back the starting value. Changed, yet equal to the start: it is empty.
        const isEmptied = fieldState.isDirty && field.value === get(formState.defaultValues, name);
        return (
          <FormFieldLayout inputId={inputId} label={label} required={required} hint={hint} error={error} className={className}>
            <Input
              {...inputProps}
              id={inputId}
              type="number"
              inputMode={inputMode}
              name={field.name}
              ref={field.ref}
              value={isEmptied ? '' : (field.value ?? '')}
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
