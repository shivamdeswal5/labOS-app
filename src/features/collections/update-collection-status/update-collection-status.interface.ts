import type { CollectionStatus, TubeType } from '@/features/collections/collections.interface';

export interface CollectionSampleItem {
  tubeType: TubeType;
  barcode: string;
  notes?: string;
}

export interface UpdateCollectionStatusRequest {
  status: CollectionStatus;
  /** Only NEW tubes: the backend adds them to those already saved. */
  samples?: CollectionSampleItem[];
  reportId?: string;
}
