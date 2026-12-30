import type { Page } from '@/lib/page';
import type { DoctorToPhone, ListedReport, ReportStatus } from '../reports.interface';

export interface ReportFilter {
  /** Matches the patient, phone, report number, test or doctor. */
  search?: string;
  status?: ReportStatus;
  isAbnormalOnly?: true;
  doctorId?: string;
}

export interface ReportListPage extends Page<ListedReport> {
  /** How many match the search and "abnormal only", whatever status is chosen. */
  countByStatus: Record<ReportStatus, number>;
  /** The whole lab, whatever is searched for. The longest waiting first. */
  doctorsToPhone: DoctorToPhone[];
  /** The whole lab, whatever is searched for. */
  summary: { toFinish: number; late: number; readyToSign: number; signedToday: number };
}
