import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QueryErrorStateProps {
  /** What failed to load, e.g. "The bills could not be loaded". */
  title: string;
  error: Error | null;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
}

/** Shown when a query fails, so a failed request never looks like an empty list. */
export function QueryErrorState({ title, error, onRetry, isRetrying, className }: QueryErrorStateProps) {
  return (
    <div role="alert" className={cn('flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-critical-wash p-4 pl-5', className)}>
      <div>
        <h2 className="font-semibold text-destructive">{title}</h2>
        <p>{error?.message}</p>
      </div>
      <Button type="button" variant="outline" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? 'Trying again…' : 'Try again'}
      </Button>
    </div>
  );
}
