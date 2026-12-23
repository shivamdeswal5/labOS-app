import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { OutsourcedTest } from '@/features/referrals/referrals.interface';

export interface SendOutActionHandlers {
  /** The test whose status is being saved. */
  updatingId?: string;
  onMarkAsSent: (test: OutsourcedTest) => void;
  onReceive: (test: OutsourcedTest) => void;
}

export function SendOutActions({ test, updatingId, onMarkAsSent, onReceive }: SendOutActionHandlers & { test: OutsourcedTest }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
      {test.status === 'PENDING' && (
        <Button type="button" size="sm" variant="outline" onClick={() => onMarkAsSent(test)} disabled={updatingId === test.id}>
          Mark as sent
        </Button>
      )}
      {(test.status === 'PENDING' || test.status === 'SENT') && (
        <Button type="button" size="sm" onClick={() => onReceive(test)}>
          Enter result
        </Button>
      )}
      <Button asChild size="sm" variant="ghost">
        <Link href={`/reports/${test.reportId}/preview`}>Open report</Link>
      </Button>
    </div>
  );
}
