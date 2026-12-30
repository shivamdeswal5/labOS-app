import { api } from '@/config/api-client';
import type { Page, PageRequest } from '@/lib/page';
import type { PatientReport } from './list-patient-reports.interface';

/** One patient's reports with their results, newest first. */
export const listPatientReports = (patientId: string, page: PageRequest): Promise<Page<PatientReport>> =>
  api.get<Page<PatientReport>>(`/patients/${patientId}/reports`, { params: page });
