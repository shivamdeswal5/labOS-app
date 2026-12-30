export interface DoctorDetails {
  id: string;
  name: string;
  clinic: string | null;
  phone: string | null;
  email: string | null;
  notes: string | null;
}

/** A doctor with what they sent and how the lab served them. */
export interface ReferringDoctor extends DoctorDetails {
  patientsThisMonth: number;
  patientsLastMonth: number;
  lastPatientAt: string | null;
  /** Reports not signed yet. */
  waitingReportCount: number;
  /** Signed this month, for tests with a time to be ready in. */
  timedReportCount: number;
  onTimeReportCount: number;
  /** The patient with a critical result this doctor was not told about yet. */
  patientToPhoneAbout: string | null;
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
  /** Who typed in the result, after checking the name. */
  receivedByName: string | null;

  reportNumber: string;
  patientName: string;
  patientAge: string | null;
  patientSex: string | null;
}
