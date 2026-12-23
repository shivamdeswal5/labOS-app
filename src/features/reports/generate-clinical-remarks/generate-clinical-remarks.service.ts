import { api } from '@/config/api-client';
import type { ClinicalRemarksResponse, GenerateClinicalRemarksRequest } from './generate-clinical-remarks.interface';

export const generateClinicalRemarks = (
  reportId: string,
  draft: GenerateClinicalRemarksRequest,
): Promise<ClinicalRemarksResponse> => api.post<ClinicalRemarksResponse>(`/reports/${reportId}/ai-impression`, draft);
