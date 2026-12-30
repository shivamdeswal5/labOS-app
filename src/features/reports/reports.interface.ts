import type { Invoice } from '@/features/billing/billing.interface';
import type { LabPrintSettings, LabProfile } from '@/features/labs/labs.interface';
import type { Patient, PatientAge } from '@/features/patients/patients.interface';

export interface TestPanel {
  id: string;
  name: string;
  category: string;
  price: number;
  sortOrder: number;
  /** What to collect, one entry per tube. Empty: the lab has not set it. */
  specimens: string[];
  tatMinutes?: number | null;
}

export interface ReferringDoctor {
  id: string;
  name: string;
  clinic?: string | null;
  phone?: string | null;
  email?: string | null;
}

export type ReportStatus = 'DRAFT' | 'FINALIZED';
export type SampleStatus = 'COLLECTED' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';

export type NormalRangeType = 'numeric' | 'text' | 'gender_specific';

export interface GenderRange {
  min: number;
  max: number;
}

export interface StructuredNormalRange {
  type: NormalRangeType;
  min?: number;
  max?: number;
  male?: GenderRange;
  female?: GenderRange;
  text?: string;
  panicLow?: number;
  panicHigh?: number;
}

export type ParameterInputType = 'TEXT' | 'NUMBER' | 'DROPDOWN' | 'GRID';

export interface PanelParameter {
  id: string;
  sectionId?: string;
  name: string;
  nameLocal?: string | null;
  unit?: string | null;
  inputType: ParameterInputType;
  options?: string[] | null;
  method?: string | null;
  normalRange?: StructuredNormalRange | null;
  sortOrder: number;
}

export interface PanelSection {
  id: string;
  panelId?: string;
  name: string;
  sortOrder: number;
  parameters: PanelParameter[];
}

export interface DetailedPanel {
  id: string;
  name: string;
  category: string;
  price?: number;
  /** What to collect, one entry per tube. Empty: the lab has not set it. */
  specimens: string[];
  tatMinutes?: number | null;
  sortOrder: number;
  sections: PanelSection[];
}

/** A test as printed on a report. */
export type PrintedPanel = Pick<DetailedPanel, 'id' | 'name' | 'category' | 'specimens' | 'sections'>;

export interface ReportPanelItem {
  id?: string;
  reportId: string;
  panelId: string;
  panel: DetailedPanel;
}

export interface ReportValueItem {
  id?: string;
  reportId?: string;
  parameterId: string;
  value: string;
  isOutOfRange?: boolean;
  remarks?: string | null;
  parameter?: PanelParameter;
}

export interface Report {
  id: string;
  reportNumber: string;
  labId: string;
  patientId: string;
  patient?: Patient;
  refByDoctorId?: string | null;
  refByDoctor?: ReferringDoctor | null;
  status: ReportStatus;
  sampleStatus: SampleStatus;
  remarks?: string | null;
  shareToken: string;
  invoice?: Invoice | null;
  createdAt: string;
  updatedAt: string;
}

/** The person who signed the report (finalized it, or last amended it). Null until signed. */
export interface ReportSigner {
  id: string;
  fullName: string;
  qualification: string | null;
  councilRegistrationNumber: string | null;
  signatureUrl: string | null;
}

export interface CriticalResult {
  parameterName: string;
  value: string;
  unit: string | null;
}

/** A critical result nobody was told about yet. Without a doctor, the patient is phoned. */
export interface DoctorToPhone {
  reportId: string;
  patientName: string;
  patientPhone: string | null;
  doctorId: string | null;
  doctorName: string | null;
  doctorPhone: string | null;
  results: CriticalResult[];
}

export interface DetailedReport extends Report {
  criticalResults: CriticalResult[] | null;
  /** Null while somebody still has to phone. */
  criticalToldAt: string | null;
  sampleCollectedAt?: string | null;
  resultsEnteredAt?: string | null;
  finalizedAt?: string | null;
  finalizedBy?: string | null;
  /** When the patient's link stops working. Null: no end date. */
  shareExpiresAt?: string | null;
  signer?: ReportSigner | null;
  deliveredAt?: string | null;
  reportPanels: ReportPanelItem[];
  values: ReportValueItem[];
  /** The tests and ranges as they were when the report was signed. Null until then. */
  signedPanels?: PrintedPanel[] | null;
}

/** GET /reports/:id: with everything that is printed. The answers to saving results and signing leave out the last three. */
export interface ReportWithDetails extends DetailedReport {
  outsourcedTests: PrintedOutsourcedTest[];
  /** The member of staff who phoned the doctor. */
  criticalToldByName: string | null;
}

/** GET /reports: only what staff need to choose the next report. */
export interface ListedReport {
  id: string;
  reportNumber: string;
  status: ReportStatus;
  createdAt: string;
  finalizedAt: string | null;
  /** When the slowest test should be ready. Null: signed, or the lab set no time for these tests. */
  dueAt: string | null;
  enteredResultCount: number;
  /** How many results the ordered tests need. */
  expectedResultCount: number;
  hasAbnormalResult: boolean;
  patient: Pick<Patient, 'id' | 'name' | 'patientNumber' | 'age' | 'sex' | 'phone'>;
  doctorName: string | null;
  tests: { name: string; specimens: string[] }[];
  /** Null: no bill was made. */
  amountDue: number | null;
}

/** The lab details printed at the top of a report. */
export type ReportLetterhead = Pick<LabProfile, 'name' | 'address' | 'phoneNumbers' | 'accentColor' | 'tagline' | 'logoUrl' | 'footerNote'> & {
  printSettings: Partial<LabPrintSettings> | null;
};

/** GET /reports/share/:token: what a patient sees. The backend sends only what is printed on the report. */
export interface SharedReport
  extends Pick<
    DetailedReport,
    | 'id'
    | 'reportNumber'
    | 'status'
    | 'remarks'
    | 'shareToken'
    | 'sampleCollectedAt'
    | 'finalizedAt'
    | 'createdAt'
    | 'updatedAt'
  > {
  lab: ReportLetterhead;
  outsourcedTests: PrintedOutsourcedTest[];
  /** A patient's link gives the age only in words. */
  patient?: Pick<Patient, 'name' | 'patientNumber' | 'sex'> & { age?: PatientAge | string | null };
  refByDoctor?: Pick<ReferringDoctor, 'name'> | null;
  signer?: Omit<ReportSigner, 'id'> | null;
  reportPanels: { panelId: string; panel: PrintedPanel }[];
  values: Pick<ReportValueItem, 'parameterId' | 'value' | 'isOutOfRange' | 'remarks'>[];
}

/** A test done by a referral laboratory, as printed on the report. */
export interface PrintedOutsourcedTest {
  id: string;
  testName: string;
  referenceLabName: string;
  resultSummary?: string | null;
  receivedAt?: string | null;
}
