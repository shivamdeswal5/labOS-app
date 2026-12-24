import { cn } from '@/lib/utils';

/** One line that ends in "…" when it does not fit. `CutTextTip` in the shell then shows all of it on hover and focus. */
export function CutText({ children, className }: { children: string; className?: string }) {
  return (
    <span data-cut-text className={cn('block truncate', className)}>
      {children}
    </span>
  );
}
