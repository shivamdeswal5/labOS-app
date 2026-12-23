'use client';

import { useId } from 'react';
import { Controller, type FieldValues } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { errorIdFor } from '../form-field-layout';
import type { CheckboxFieldProps } from './checkbox-field.interface';

/** A boolean field: the label sits beside the box, and clicking either toggles it. */
export function CheckboxField<TValues extends FieldValues>({
  name,
  control,
  label,
  description,
  hint,
  className,
  disabled,
}: CheckboxFieldProps<TValues>) {
  const inputId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        return (
          <div className={cn('space-y-1', className)}>
            <label htmlFor={inputId} className="flex items-start gap-2.5 cursor-pointer">
              <input
                id={inputId}
                type="checkbox"
                name={field.name}
                ref={field.ref}
                checked={Boolean(field.value)}
                onChange={(event) => field.onChange(event.target.checked)}
                onBlur={field.onBlur}
                disabled={field.disabled || disabled}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorIdFor(inputId) : undefined}
                className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
              />
              <span>
                <span className="block text-sm font-medium text-foreground">{label}</span>
                {description && <span className="block text-xs text-muted-foreground">{description}</span>}
              </span>
            </label>
            {hint && !error && <p className="text-[11px] text-muted-foreground pl-6.5">{hint}</p>}
            {error && (
              <p id={errorIdFor(inputId)} role="alert" className="text-[11px] text-destructive pl-6.5">
                {error}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}
