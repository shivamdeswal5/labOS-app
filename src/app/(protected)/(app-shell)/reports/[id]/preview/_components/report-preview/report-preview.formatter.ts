import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatMoment } from '@/lib/formatters';
import { rulesFor } from '@/lib/report-status';

export interface WayBack {
  label: string;
  href: string;
}

/** Where a report can be opened from, as `?from=…`. From anywhere else, or from a link in a message, it goes back to Today. */
const WAYS_BACK: Record<string, (report?: Pick<DetailedReport, 'patientId' | 'refByDoctorId'>) => WayBack> = {
  patients: (report) => ({ label: 'Patients', href: report ? `/patients?patient=${report.patientId}` : '/patients' }),
  doctors: (report) => ({ label: 'Doctors', href: report?.refByDoctorId ? `/referrals?doctor=${report.refByDoctorId}` : '/referrals' }),
  billing: () => ({ label: 'Billing', href: '/billing' }),
  tests: () => ({ label: 'Tests', href: '/panels?show=sent' }),
  messages: () => ({ label: 'Messages', href: '/settings?tab=messages' }),
};

export const wayBackFrom = (from: string | null, report?: Pick<DetailedReport, 'patientId' | 'refByDoctorId'>): WayBack =>
  (from && Object.hasOwn(WAYS_BACK, from) && WAYS_BACK[from](report)) || { label: 'Today', href: '/' };

export const describeSigning = (report: DetailedReport): string =>
  rulesFor(report).isSigned && report.finalizedAt ? `signed ${formatMoment(report.finalizedAt)}` : 'not signed yet';
