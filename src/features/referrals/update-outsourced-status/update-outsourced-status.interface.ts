import type { OutsourcedTestStatus } from '@/features/referrals/referrals.interface';

export interface UpdateOutsourcedStatusRequest {
  status: OutsourcedTestStatus;
  cost?: number;
  notes?: string;
  resultSummary?: string;
  referenceLabReportId?: string;
  /** Needed to save a result. */
  isNameChecked?: boolean;
  referenceLabName?: string;
  courierName?: string;
  courierTrackingNumber?: string;
}
