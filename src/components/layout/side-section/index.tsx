import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** A part of the panel beside the report. On a phone each part is a card of its own. */
export function SideSection({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('max-sm:rounded-2xl max-sm:bg-card max-sm:p-4 max-sm:shadow-raised', className)} {...props} />;
}
