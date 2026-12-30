import type { Page } from '@/lib/page';
import type { CollectionRequest, VisitDay } from '../collections.interface';

export interface CollectionFilter {
  /** Matches the patient, phone, address, booking number or who goes, on any day. */
  search?: string;
  /** Today also has earlier visits whose sample is not registered yet. */
  day: VisitDay;
}

export interface CollectionListPage extends Page<CollectionRequest> {
  /** Without cancelled visits. */
  countByDay: Record<VisitDay, number>;
}
