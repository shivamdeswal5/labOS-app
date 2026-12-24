'use client';

import { Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { describeFailure } from '@/config/api-error';
import { useRenewShareLink } from '@/features/reports/renew-share-link/use-renew-share-link';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { rulesFor } from '@/lib/report-status';
import { hasShareLinkExpired } from '@/lib/share-link-expiry';
import { formatDate } from '@/lib/formatters';

interface PatientLinkStatusProps {
  report: Pick<DetailedReport, 'id' | 'status' | 'shareExpiresAt'>;
}

/** Tells staff whether the patient can open the report link or QR code, and lets them renew it. */
export function PatientLinkStatus({ report }: PatientLinkStatusProps) {
  const renewLink = useRenewShareLink(report.id);
  const { isSigned } = rulesFor(report);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm print:hidden">
      <p className="flex items-center gap-2">
        <Link2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        {describeLink(report)}
      </p>
      {isSigned && (
        <Button type="button" variant="outline" size="sm" onClick={() => renewLink.mutate()} disabled={renewLink.isPending}>
          {renewLink.isPending ? 'Renewing…' : 'Renew for 90 days'}
        </Button>
      )}
      {renewLink.isError && (
        <p role="alert" className="w-full text-destructive">
          {describeFailure('The link was not renewed', renewLink.error)}
        </p>
      )}
    </div>
  );
}

function describeLink(report: PatientLinkStatusProps['report']): string {
  if (!rulesFor(report).isSigned) return 'Patient link: opens once the report is signed.';
  if (!report.shareExpiresAt) return 'Patient link: works, with no end date.';
  const date = formatDate(report.shareExpiresAt);
  return hasShareLinkExpired(report) ? `Patient link: expired on ${date}.` : `Patient link: works until ${date}.`;
}
