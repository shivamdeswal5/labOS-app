import { api } from '@/config/api-client';
import type { RecordDoctorToldResponse } from './record-doctor-told.interface';

export const recordDoctorTold = (reportId: string): Promise<RecordDoctorToldResponse> =>
  api.post<RecordDoctorToldResponse>(`/reports/${reportId}/doctor-told`, {});
