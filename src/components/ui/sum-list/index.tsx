import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';

export interface SumLine {
  /** Needed where two lines may read the same. */
  key?: string;
  label: string;
  amount: number;
  isTotal?: boolean;
}

/** Amounts under each other, with the total under a line. */
export function SumList({ lines, className }: { lines: SumLine[]; className?: string }) {
  return (
    <dl className={cn('space-y-2.5', className)}>
      {lines.map(({ key, label, amount, isTotal }) => (
        <div key={key ?? label} className={cn('flex items-baseline justify-between gap-5', isTotal && 'border-t border-border pt-3 text-lg font-semibold')}>
          <dt>{label}</dt>
          <dd className="whitespace-nowrap">{formatCurrency(amount)}</dd>
        </div>
      ))}
    </dl>
  );
}
