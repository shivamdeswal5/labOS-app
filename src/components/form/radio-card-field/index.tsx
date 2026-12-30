'use client';

import { useId } from 'react';
import { Controller, type FieldValues } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { errorIdFor } from '../form-field-layout';
import type { RadioCardFieldProps } from './radio-card-field.interface';

/** A single choice shown as cards, for options that need a line of explanation each. */
export function RadioCardField<TValues extends FieldValues>({
  name,
  control,
  label,
  required,
  className,
  options,
}: RadioCardFieldProps<TValues>) {
  const groupId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        return (
          <fieldset className={cn('space-y-2', className)} aria-describedby={error ? errorIdFor(groupId) : undefined}>
            <legend className="text-sm font-semibold">
              {label}
              {required && <span className="text-destructive"> *</span>}
            </legend>
            {options.map((option, index) => {
              const isChecked = field.value === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3',
                    isChecked ? 'border-primary bg-chosen' : 'border-border',
                  )}
                >
                  <input
                    type="radio"
                    name={field.name}
                    ref={index === 0 ? field.ref : undefined}
                    value={option.value}
                    checked={isChecked}
                    onChange={() => field.onChange(option.value)}
                    onBlur={field.onBlur}
                    disabled={field.disabled}
                    className="mt-1 accent-primary"
                  />
                  <span>
                    <span className="block font-semibold">{option.label}</span>
                    {option.description && (
                      <span className="block text-sm text-muted-foreground">{option.description}</span>
                    )}
                  </span>
                </label>
              );
            })}
            {error && (
              <p id={errorIdFor(groupId)} role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </fieldset>
        );
      }}
    />
  );
}
