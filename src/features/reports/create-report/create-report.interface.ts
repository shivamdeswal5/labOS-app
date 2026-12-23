import type { InvoicePaymentStatus, PaymentMethod } from '@/features/billing/billing.interface';

export interface CreateReportBilling {
  discount?: number;
  paymentMethod?: PaymentMethod;
  paymentStatus?: InvoicePaymentStatus;
  paidAmount?: number;
  notes?: string;
}

export interface CreateReportRequest {
  patientId: string;
  reportNumber?: string;
  refByDoctorId?: string | null;
  panelIds: string[];
  remarks?: string | null;
  billing?: CreateReportBilling;
}
