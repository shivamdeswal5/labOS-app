import { cn } from '@/lib/utils';
import type { FormFieldLayoutProps } from './form-field-layout.interface';

export const hintIdFor = (inputId: string) => `${inputId}-hint`;
export const errorIdFor = (inputId: string) => `${inputId}-error`;

/** Ids of the hint and error texts, for the input's aria-describedby. */
export const describedByFor = (inputId: string, hasHint: boolean, hasError: boolean) =>
  [hasHint && hintIdFor(inputId), hasError && errorIdFor(inputId)].filter(Boolean).join(' ') || undefined;

/** Label, required mark, hint and validation error, laid out the same way for every field. */
export function FormFieldLayout({ inputId, label, required, hint, error, className, children }: FormFieldLayoutProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={inputId} className="block text-xs font-semibold text-muted-foreground">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={hintIdFor(inputId)} className="text-[11px] text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorIdFor(inputId)} role="alert" className="text-[11px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
