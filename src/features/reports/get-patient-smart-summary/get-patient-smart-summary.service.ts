import { api } from '@/config/api-client';
import type { PatientSmartSummary } from './get-patient-smart-summary.interface';

export const getPatientSmartSummary = (shareToken: string): Promise<PatientSmartSummary> =>
  api.get<PatientSmartSummary>(`/reports/share/${shareToken}/ai-summary`);
