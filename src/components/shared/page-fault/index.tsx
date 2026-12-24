'use client';

import { useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { reportFault } from '@/features/monitoring/report-fault/report-fault.service';
import { EmptyState } from '../empty-state';

/** What Next.js gives every `error.tsx`. */
export interface PageFaultProps {
  error: Error & { digest?: string };
  retry: () => void;
}

/** A fault in our own code stopped this page. Says what is safe and offers two ways on. */
export function PageFault({ error, retry }: PageFaultProps) {
  useEffect(() => {
    reportFault(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-1 items-center justify-center">
      <EmptyState
        icon={TriangleAlert}
        title="This page stopped working"
        description="The fault is ours, not yours. What you saved before is safe. If you were saving just now, look whether it is there before you do it again."
        action={
          <>
            <Button type="button" onClick={retry}>
              Try again
            </Button>
            {/* A plain link: it loads the whole app fresh, which also clears what broke. */}
            <Button asChild variant="outline">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/">Go to Today</a>
            </Button>
          </>
        }
      />
    </div>
  );
}
