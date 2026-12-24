import type { CollectionStatus } from '@/features/collections/collections.interface';
import { cn } from '@/lib/utils';
import { COLLECTION_STATUS_LABELS } from '@/lib/collection-labels';

const STATUS_CLASSES: Record<CollectionStatus, string> = {
  REQUESTED: 'bg-amber-100 text-amber-700 border-amber-300',
  ASSIGNED: 'bg-blue-100 text-blue-700 border-blue-300',
  IN_TRANSIT: 'bg-purple-100 text-purple-700 border-purple-300',
  SAMPLE_COLLECTED: 'bg-teal-100 text-teal-700 border-teal-300',
  DELIVERED_TO_LAB: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  CANCELLED: 'bg-muted text-muted-foreground border-border',
};

export function BookingStatusBadge({ status }: { status: CollectionStatus }) {
  return (
    <span className={cn('px-2 py-0.5 rounded border text-sm font-semibold whitespace-nowrap', STATUS_CLASSES[status])}>
      {COLLECTION_STATUS_LABELS[status]}
    </span>
  );
}
