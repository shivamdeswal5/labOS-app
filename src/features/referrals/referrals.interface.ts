export type CommissionType = 'PERCENTAGE' | 'FLAT' | 'NONE';

export type CommissionStatus = 'PENDING' | 'SETTLED';

export interface ReferringDoctor {
  id: string;
  name: string;
  clinic?: string | null;
  phone?: string | null;
  email?: string | null;
  commissionType: CommissionType;
  commissionValue: number;
  notes?: string | null;
  /** How many commission entries the ledger holds, paid or not. */
  activeCasesCount: number;
  pendingAmount: number;
  settledAmount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CommissionLedgerEntry {
  id: string;
  doctorId: string;
  reportId?: string | null;
  amount: number;
  status: CommissionStatus;
  settledAt?: string | null;
  notes?: string | null;
  createdAt: string;
}

export type OutsourcedTestStatus = 'PENDING' | 'SENT' | 'RECEIVED' | 'CANCELLED';

export interface OutsourcedTest {
  id: string;
  labId: string;
  reportId: string;
  testName: string;
  referenceLabName: string;
  status: OutsourcedTestStatus;
  cost: number | null;
  sentAt?: string | null;
  receivedAt?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt?: string;

  resultSummary: string | null;
  courierName: string | null;
  courierTrackingNumber: string | null;
  referenceLabReportId: string | null;

  reportNumber: string;
  patientName: string;
  patientAge: string | null;
  patientSex: string | null;
}
