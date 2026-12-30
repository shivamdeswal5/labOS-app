import { useMutation } from '@tanstack/react-query';
import { getReportPdf } from '@/features/reports/get-report-pdf/get-report-pdf.service';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { saveReportPdf } from '@/lib/save-report-pdf';

export function useReportPdf({ id, reportNumber }: Pick<DetailedReport, 'id' | 'reportNumber'>) {
  const { mutate, isPending, error } = useMutation({
    mutationFn: () => getReportPdf(id),
    onSuccess: (pdf) => saveReportPdf(pdf, reportNumber),
  });
  return { download: () => mutate(), isDownloading: isPending, error };
}
