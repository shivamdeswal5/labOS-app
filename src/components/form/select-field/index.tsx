'use client';

import { useId } from 'react';
import { Controller, type FieldValues } from 'react-hook-form';
import { Select } from '@/components/ui/select';
import { describedByFor, FormFieldLayout } from '../form-field-layout';
import type { SelectFieldProps } from './select-field.interface';

export function SelectField<TValues extends FieldValues>({
  name,
  control,
  label,
  required,
  hint,
  className,
  selectClassName,
  options,
  placeholder,
  ...selectProps
}: SelectFieldProps<TValues>) {
  const inputId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        return (
          <FormFieldLayout inputId={inputId} label={label} required={required} hint={hint} error={error} className={className}>
            <Select
              {...selectProps}
              id={inputId}
              name={field.name}
              ref={field.ref}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              disabled={field.disabled || selectProps.disabled}
              aria-invalid={Boolean(error)}
              aria-describedby={describedByFor(inputId, Boolean(hint), Boolean(error))}
              className={selectClassName}
            >
              {placeholder !== undefined && <option value="">{placeholder}</option>}
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FormFieldLayout>
        );
      }}
    />
  );
}
