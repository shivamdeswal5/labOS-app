import type { CollectionStatus } from '@/features/collections/collections.interface';

export const COLLECTION_STATUS_LABELS: Record<CollectionStatus, string> = {
  REQUESTED: 'Nobody is going yet',
  ASSIGNED: 'Someone will go',
  IN_TRANSIT: 'On the way',
  SAMPLE_COLLECTED: 'Samples taken',
  DELIVERED_TO_LAB: 'At the lab',
  CANCELLED: 'Cancelled',
};
