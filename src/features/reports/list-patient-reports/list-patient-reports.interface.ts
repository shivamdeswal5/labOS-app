import type { DetailedReport } from '../reports.interface';

export interface PatientReport extends DetailedReport {
  /** Null: no bill was made. */
  amountDue: number | null;
}
