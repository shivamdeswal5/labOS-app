'use client';

import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Controller, type FieldValues } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { describedByFor, FormFieldLayout } from '../form-field-layout';
import type { PasswordFieldProps } from './password-field.interface';

/** A password box with a show/hide button. */
export function PasswordField<TValues extends FieldValues>({
  name,
  control,
  label,
  required,
  hint,
  className,
  inputClassName,
  ...inputProps
}: PasswordFieldProps<TValues>) {
  const inputId = useId();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        return (
          <FormFieldLayout inputId={inputId} label={label} required={required} hint={hint} error={error} className={className}>
            <div className="relative">
              <Input
                {...inputProps}
                id={inputId}
                type={isVisible ? 'text' : 'password'}
                name={field.name}
                ref={field.ref}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={field.disabled || inputProps.disabled}
                aria-invalid={Boolean(error)}
                aria-describedby={describedByFor(inputId, Boolean(hint), Boolean(error))}
                className={cn('pr-10', inputClassName)}
              />
              <button
                type="button"
                onClick={() => setIsVisible((visible) => !visible)}
                aria-label={isVisible ? 'Hide characters' : 'Show characters'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormFieldLayout>
        );
      }}
    />
  );
}
