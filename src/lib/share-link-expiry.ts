import type { DetailedReport } from '@/features/reports/reports.interface';

/** True once the patient can no longer open the report link or its printed QR code. */
export function hasShareLinkExpired(report: Pick<DetailedReport, 'shareExpiresAt'>): boolean {
  return Boolean(report.shareExpiresAt) && new Date(report.shareExpiresAt!).getTime() < Date.now();
}
