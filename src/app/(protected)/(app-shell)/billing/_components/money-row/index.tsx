import type { ReactNode } from 'react';
import { CutText } from '@/components/shared/cut-text';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';

interface MoneyGroupProps {
  title: string;
  /** Left out while a part of the rows is not loaded: a smaller sum would mislead. */
  total?: number;
  children: ReactNode;
}

export function MoneyGroup({ title, total, children }: MoneyGroupProps) {
  return (
    <section className="pt-3">
      <h2 className="flex justify-between gap-4 px-5 pb-1 text-sm font-semibold text-muted-foreground sm:px-7">
        <span>{title}</span>
        {total !== undefined && <span>{formatCurrency(total)}</span>}
      </h2>
      <ul>{children}</ul>
    </section>
  );
}

interface MoneyRowProps {
  name: string;
  detail: string;
  amount: number;
  side: string;
  onOpen?: () => void;
  /** Stands beside the row on a computer. On a phone the opened bill has it. */
  action?: ReactNode;
}

const ROW_CLASS =
  'grid min-h-16 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 rounded-[14px] px-3.5 py-2.5 text-left sm:grid-cols-[minmax(0,1fr)_10.5rem] sm:px-4';

export function MoneyRow({ name, detail, amount, side, onOpen, action }: MoneyRowProps) {
  const content = (
    <>
      <span className="min-w-0 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-center md:gap-6">
        <strong className="block text-base leading-snug font-semibold wrap-anywhere">{name}</strong>
        <CutText className="text-sm text-muted-foreground">{detail}</CutText>
      </span>
      <span className="text-right">
        <strong className={cn('block text-base font-semibold', amount < 0 && 'text-destructive')}>{formatCurrency(amount)}</strong>
        <span className="block text-sm text-muted-foreground">{side}</span>
      </span>
    </>
  );
  return (
    <li className="mx-1.5 flex items-center gap-3 sm:mx-3">
      {onOpen ? (
        <button type="button" onClick={onOpen} className={cn(ROW_CLASS, 'hover:bg-accent')}>
          {content}
        </button>
      ) : (
        <div className={ROW_CLASS}>{content}</div>
      )}
      {action && <span className="hidden w-37 shrink-0 md:block">{action}</span>}
    </li>
  );
}
