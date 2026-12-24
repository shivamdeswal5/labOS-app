'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface LoadingStateProps {
  /** `Skeleton` shapes laid out like the real page, so nothing jumps when it arrives. */
  children: ReactNode;
  onRetry?: () => void;
  className?: string;
}

const SLOW_AFTER_MS = 10_000;

/** What stands on a page while it loads. After ten seconds it says so and offers another try. */
export function LoadingState({ children, onRetry, className }: LoadingStateProps) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (isSlow) return;
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isSlow]);

  return (
    <div aria-busy className={className}>
      <div role="status" className={isSlow ? 'flex flex-wrap items-center gap-3 px-5 py-3 sm:px-7' : 'sr-only'}>
        {isSlow ? 'Still loading. Your connection may be slow.' : 'Loading'}
        {isSlow && onRetry && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setIsSlow(false);
              onRetry();
            }}
          >
            Try again
          </Button>
        )}
      </div>
      <div className="animate-appear-late">{children}</div>
    </div>
  );
}
