import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** The deep top of a page, under the menu. The page's `WorkSheet` lies over its lower edge. */
export function PageHero({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('bg-deep px-5 pt-1 pb-10 text-deep-foreground sm:px-8 sm:pt-6.5 sm:pb-22 print:hidden', className)}>{children}</div>;
}
