import type { InputHTMLAttributes } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '../input';

/** The longest search the backend takes. */
const MAX_SEARCH_LENGTH = 100;

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: string;
  onChange: (text: string) => void;
  /** Read by screen readers; the box has no visible label. */
  label: string;
}

export function SearchInput({ value, onChange, label, className, ...inputProps }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Search className="size-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
      <Input
        {...inputProps}
        type="text"
        maxLength={MAX_SEARCH_LENGTH}
        role="searchbox"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="border-border bg-secondary pr-11 pl-10.5"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
        >
          <X className="size-4.5" />
        </button>
      )}
    </div>
  );
}
