import { api } from '@/config/api-client';

/** Public: the PDF behind a patient's link. */
export const getSharedReportPdf = (shareToken: string): Promise<Blob> => api.getBlob(`/reports/share/${shareToken}/pdf`);
