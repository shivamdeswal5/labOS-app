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
            <legend className="text-xs font-semibold text-muted-foreground">
              {label}
              {required && <span className="text-destructive"> *</span>}
            </legend>
            {options.map((option, index) => {
              const isChecked = field.value === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    'flex items-start gap-3 p-3 rounded-md border cursor-pointer',
                    isChecked ? 'border-primary bg-primary/5' : 'border-border',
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
                    <span className="block text-sm font-medium text-foreground">{option.label}</span>
                    {option.description && (
                      <span className="block text-xs text-muted-foreground">{option.description}</span>
                    )}
                  </span>
                </label>
              );
            })}
            {error && (
              <p id={errorIdFor(groupId)} role="alert" className="text-[11px] text-destructive">
                {error}
              </p>
            )}
          </fieldset>
        );
      }}
    />
  );
}
