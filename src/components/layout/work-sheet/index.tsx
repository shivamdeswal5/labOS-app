import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** The white sheet a page works on, laid over its `PageHero`. On a phone it fills the screen. */
export function WorkSheet({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn('relative -mt-5.5 flex-1 rounded-t-3xl bg-card sm:mx-6 sm:-mt-15 sm:mb-8 sm:flex-none sm:rounded-3xl sm:shadow-sheet', className)}
      {...props}
    />
  );
}
