import type { DetailedReport, ReportStatus } from '@/features/reports/reports.interface';
import { hasShareLinkExpired } from '@/lib/share-link-expiry';

interface ReportStatusRules {
  label: string;
  badgeVariant: 'success' | 'warning';
  isSigned: boolean;
  canEditResults: boolean;
  /** What staff do next with the report, and the page where they do it. */
  nextStep: { label: string; page: 'entry' | 'preview' };
}

/** Everything a status allows, in one place. A new status does not compile until its rules are written here. */
const RULES: Record<ReportStatus, ReportStatusRules> = {
  DRAFT: {
    label: 'Not signed',
    badgeVariant: 'warning',
    isSigned: false,
    canEditResults: true,
    nextStep: { label: 'Enter results', page: 'entry' },
  },
  FINALIZED: {
    label: 'Signed',
    badgeVariant: 'success',
    isSigned: true,
    canEditResults: false,
    nextStep: { label: 'View and print', page: 'preview' },
  },
};

export const rulesFor = ({ status }: { status: ReportStatus }): ReportStatusRules => RULES[status];

/** The patient's link opens only for a signed report, and only until it expires. */
export const canSendToPatient = (report: Pick<DetailedReport, 'status' | 'shareExpiresAt'>): boolean =>
  rulesFor(report).isSigned && !hasShareLinkExpired(report);

export const hasAbnormalResult = ({ values }: Pick<DetailedReport, 'values'>): boolean =>
  values?.some(({ isOutOfRange }) => isOutOfRange) ?? false;
