import type { CollectionStatus } from '@/features/collections/collections.interface';

export const COLLECTION_STATUS_LABELS: Record<CollectionStatus, string> = {
  REQUESTED: 'Not assigned',
  ASSIGNED: 'Assigned',
  IN_TRANSIT: 'On the way to patient',
  SAMPLE_COLLECTED: 'Collected',
  DELIVERED_TO_LAB: 'At the lab',
  CANCELLED: 'Cancelled',
};
