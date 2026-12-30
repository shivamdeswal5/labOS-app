import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ChoiceGroupProps<TValue extends string> {
  label: string;
  options: readonly { value: TValue; label: string }[];
  value: TValue;
  onChange: (value: TValue) => void;
  className?: string;
}

/** A few options side by side. The chosen one is tinted, so it never looks like the button to press. */
export function ChoiceGroup<TValue extends string>({ label, options, value, onChange, className }: ChoiceGroupProps<TValue>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => (
        <ChoiceButton key={option.value} isChosen={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </ChoiceButton>
      ))}
    </div>
  );
}

/** One option. On its own where several can be chosen. */
export function ChoiceButton({ isChosen, onClick, children }: { isChosen: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      onClick={onClick}
      className="min-h-12 rounded-lg border border-border bg-card px-3.5 text-left hover:border-input aria-pressed:border-primary aria-pressed:bg-chosen aria-pressed:font-semibold aria-pressed:text-chosen-foreground sm:min-h-11"
    >
      {children}
    </button>
  );
}
