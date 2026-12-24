import { cn } from '@/lib/utils';

/** One grey shape. Lay several out like the real page, inside a `LoadingState`. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('h-4 rounded-md bg-muted animate-pulse', className)} />;
}
