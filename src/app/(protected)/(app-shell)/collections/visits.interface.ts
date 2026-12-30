import type { CollectionRequest } from '@/features/collections/collections.interface';

export interface VisitGroup {
  title: string;
  /** Somebody must decide something. */
  isUrgent: boolean;
  visits: CollectionRequest[];
}

/** One tube to draw, or one that was drawn. */
export interface VisitTube {
  key: string;
  specimen: string;
  /** "Purple tube", or the lab's own words when they name no cap. */
  name: string;
  tests: string[];
  /** Known once the samples are taken. */
  barcode?: string;
  isMissing?: boolean;
}

export interface VisitEvent {
  at: string;
  text: string;
}
