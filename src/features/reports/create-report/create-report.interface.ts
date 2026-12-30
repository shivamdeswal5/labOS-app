import type { PaymentMethod } from '@/features/billing/billing.interface';

export interface CreateReportBilling {
  discount?: number;
  /** What the patient pays now, and how. */
  paidAmount?: number;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

export interface CreateReportRequest {
  patientId: string;
  /** The home visit the sample comes from. */
  collectionId?: string;
  reportNumber?: string;
  refByDoctorId?: string | null;
  panelIds: string[];
  remarks?: string | null;
  billing?: CreateReportBilling;
}
