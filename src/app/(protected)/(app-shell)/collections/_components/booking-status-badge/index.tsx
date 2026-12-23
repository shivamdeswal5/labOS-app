import type { CollectionStatus } from '@/features/collections/collections.interface';
import { cn } from '@/lib/utils';
import { COLLECTION_STATUS_LABELS } from '@/lib/collection-labels';

const STATUS_CLASSES: Record<CollectionStatus, string> = {
  REQUESTED: 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  ASSIGNED: 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  IN_TRANSIT: 'bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
  SAMPLE_COLLECTED: 'bg-teal-100 text-teal-700 border-teal-300 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  DELIVERED_TO_LAB: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  CANCELLED: 'bg-muted text-muted-foreground border-border',
};

export function BookingStatusBadge({ status }: { status: CollectionStatus }) {
  return (
    <span className={cn('px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap', STATUS_CLASSES[status])}>
      {COLLECTION_STATUS_LABELS[status]}
    </span>
  );
}
