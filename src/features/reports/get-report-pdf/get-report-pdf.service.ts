import { api } from '@/config/api-client';

export const getReportPdf = (reportId: string): Promise<Blob> => api.getBlob(`/reports/${reportId}/pdf`);
