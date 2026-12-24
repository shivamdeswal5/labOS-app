import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PopoverProps {
  /** The button that opens it carries `popoverTarget={id}`. */
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
}

/** A small panel under the top bar. The browser itself closes it with Escape or a click elsewhere; so does a link or a button inside that opens a dialog, which would otherwise lie under it. */
export function Popover({ id, label, children, className }: PopoverProps) {
  return (
    <div
      id={id}
      popover="auto"
      role="dialog"
      aria-label={label}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a, [aria-haspopup="dialog"]')) event.currentTarget.hidePopover();
      }}
      className={cn(
        // Under its own button; at the right edge in a browser that cannot place it there yet.
        'fixed inset-auto top-16 right-6 supports-[position-area:bottom]:inset-auto supports-[position-area:bottom]:mt-2 supports-[position-area:bottom]:[position-area:bottom_span-left]',
        'rounded-xl bg-card p-2 text-foreground shadow-sheet print:hidden',
        className,
      )}
    >
      {children}
    </div>
  );
}
