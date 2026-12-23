'use client';

import { useId } from 'react';
import { Controller, type FieldValues } from 'react-hook-form';
import { Textarea } from '@/components/ui/textarea';
import { describedByFor, FormFieldLayout } from '../form-field-layout';
import type { TextareaFieldProps } from './textarea-field.interface';

export function TextareaField<TValues extends FieldValues>({
  name,
  control,
  label,
  required,
  hint,
  className,
  textareaClassName,
  ...textareaProps
}: TextareaFieldProps<TValues>) {
  const inputId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        return (
          <FormFieldLayout inputId={inputId} label={label} required={required} hint={hint} error={error} className={className}>
            <Textarea
              {...textareaProps}
              id={inputId}
              name={field.name}
              ref={field.ref}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              disabled={field.disabled || textareaProps.disabled}
              aria-invalid={Boolean(error)}
              aria-describedby={describedByFor(inputId, Boolean(hint), Boolean(error))}
              className={textareaClassName}
            />
          </FormFieldLayout>
        );
      }}
    />
  );
}
