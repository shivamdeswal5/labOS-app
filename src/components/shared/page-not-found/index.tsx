import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '../empty-state';

/** The address leads nowhere, or to something of another lab, which must look the same. */
export function PageNotFound() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <EmptyState
        icon={SearchX}
        title="This page does not exist"
        description="The link may be old or typed wrong, or what it showed is no longer there."
        action={
          <Button asChild>
            <Link href="/">Go to Today</Link>
          </Button>
        }
      />
    </div>
  );
}
