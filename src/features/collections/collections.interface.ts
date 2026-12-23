export type CollectionStatus =
  | 'REQUESTED'
  | 'ASSIGNED'
  | 'IN_TRANSIT'
  | 'SAMPLE_COLLECTED'
  | 'DELIVERED_TO_LAB'
  | 'CANCELLED';

export type TubeType =
  | 'EDTA'
  | 'SERUM'
  | 'FLUORIDE'
  | 'CITRATE'
  | 'HEPARIN'
  | 'URINE'
  | 'OTHER';

export interface CollectionSample {
  id: string;
  collectionRequestId: string;
  tubeType: TubeType;
  barcode: string;
  notes?: string | null;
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
  timeSlot: string; // e.g. "07:30 - 08:30 AM"
  status: CollectionStatus;
  assignedPhlebotomistId?: string | null;
  assignedPhlebotomistName?: string | null;
  isFastingRequired: boolean;
  testNames: string[];
  specialInstructions?: string | null;
  cancellationReason?: string | null;
  collectedAt?: string | null;
  deliveredToLabAt?: string | null;
  reportId?: string | null;
  samples: CollectionSample[];
  createdAt: string;
  updatedAt: string;
}
