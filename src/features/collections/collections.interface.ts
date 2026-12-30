import type { PaymentMethod } from '@/features/billing/billing.interface';

export type CollectionStatus =
  | 'REQUESTED'
  | 'ASSIGNED'
  | 'IN_TRANSIT'
  | 'SAMPLE_COLLECTED'
  | 'DELIVERED_TO_LAB'
  | 'CANCELLED';

export type VisitDay = 'TODAY' | 'TOMORROW' | 'LATER';

export interface CollectionSample {
  id: string;
  collectionRequestId: string;
  /** The lab's own words for what was taken. */
  specimen: string;
  /** The label number on the tube. */
  barcode: string;
  /** Taken, but it did not reach the lab. */
  isMissing: boolean;
  createdAt: string;
}

export interface CollectionRequest {
  id: string;
  labId: string;
  requestNumber: string; // e.g. "COL-2026-081"
  patientId?: string | null;
  patientName: string;
  patientPhone: string;
  patientAge?: string | null;
  patientSex: 'MALE' | 'FEMALE' | 'OTHER' | 'UNSPECIFIED';
  address: string;
  preferredDate: string; // YYYY-MM-DD
  timeSlot: string; // "07:30-08:30", see lib/visit-time.ts
  status: CollectionStatus;
  assignedPhlebotomistId?: string | null;
  assignedPhlebotomistName?: string | null;
  isFastingRequired: boolean;
  testNames: string[];
  specialInstructions?: string | null;
  cancellationReason?: string | null;
  assignedAt: string | null;
  leftAt: string | null;
  cancelledAt: string | null;
  /** Null: not asked. False: they had eaten. */
  isFastingConfirmed: boolean | null;
  /** Money taken at the door. The backend sends decimals as text. */
  advanceAmount: string | null;
  advanceMethod: PaymentMethod | null;
  collectedAt?: string | null;
  deliveredToLabAt?: string | null;
  reportId?: string | null;
  samples: CollectionSample[];
  createdAt: string;
  updatedAt: string;
}
