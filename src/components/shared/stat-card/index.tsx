import type { ComponentType, ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  icon: ComponentType<{ className?: string }>;
  /** Makes the card a link to the page behind the figure. */
  href?: string;
}

const CARD_CLASS = 'block p-4 bg-card rounded-lg border border-border shadow-xs';

/** One figure in the row of figures at the top of a page. */
export function StatCard({ label, value, detail, icon: Icon, href }: StatCardProps) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        <span>{label}</span>
        <Icon className="w-4 h-4 shrink-0" />
      </div>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-2xl font-bold font-mono tracking-tight tabular-nums text-foreground">{value}</span>
        {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
      </div>
    </>
  );

  if (!href) return <div className={CARD_CLASS}>{content}</div>;
  return (
    <Link href={href} className={cn(CARD_CLASS, 'transition-colors hover:border-primary/40 hover:bg-muted/30')}>
      {content}
    </Link>
  );
}
