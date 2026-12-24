import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

/** Native select styled like Input: keyboard and screen-reader support come from the browser. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'h-12 w-full rounded-lg border border-input bg-card px-3 text-base disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive sm:h-11',
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';
