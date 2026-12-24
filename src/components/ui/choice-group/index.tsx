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
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-12 rounded-lg border border-border bg-card px-3.5 whitespace-nowrap hover:border-input aria-pressed:border-primary aria-pressed:bg-chosen aria-pressed:font-semibold aria-pressed:text-chosen-foreground sm:min-h-11"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
