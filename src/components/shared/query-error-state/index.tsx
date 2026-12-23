'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { QueryErrorStateProps } from './query-error-state.interface';

/** Shown when a query fails, so a failed request never looks like an empty list. */
export function QueryErrorState({ title, error, onRetry, isRetrying, className }: QueryErrorStateProps) {
  const message = error instanceof Error ? error.message : 'Something went wrong. Check your connection and try again.';

  return (
    <div role="alert" className={cn('p-5 rounded-xl border border-destructive/20 bg-destructive/5 space-y-3', className)}>
      <div className="flex items-center gap-2 text-sm font-semibold text-destructive">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{title}</span>
      </div>
      <p className="text-xs text-muted-foreground">{message}</p>
      <Button size="sm" variant="outline" onClick={onRetry} disabled={isRetrying} className="gap-1.5 text-xs">
        <RefreshCw className={cn('w-3.5 h-3.5', isRetrying && 'animate-spin')} />
        Try again
      </Button>
    </div>
  );
}
