'use client';

import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { useRenewShareLink } from '@/features/reports/renew-share-link/use-renew-share-link';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatDate } from '@/lib/formatters';
import { rulesFor } from '@/lib/report-status';
import { hasShareLinkExpired } from '@/lib/share-link-expiry';

type LinkedReport = Pick<DetailedReport, 'id' | 'status' | 'shareExpiresAt'>;

/** Tells staff whether the patient can open the report link or QR code, and lets them renew it. */
export function PatientLink({ report }: { report: LinkedReport }) {
  const renewLink = useRenewShareLink(report.id);

  return (
    <div>
      <h2 className="font-semibold">Patient’s link</h2>
      <p className="text-muted-foreground">{describeLink(report)}</p>
      {rulesFor(report).isSigned && (
        <Button type="button" variant="link" onClick={() => renewLink.mutate()} disabled={renewLink.isPending} className="px-0">
          {renewLink.isPending ? 'Renewing…' : 'Renew for 90 days'}
        </Button>
      )}
      <FormError title="The link was not renewed" error={renewLink.error} />
    </div>
  );
}

function describeLink(report: LinkedReport): string {
  if (!rulesFor(report).isSigned) return 'Opens once the report is signed.';
  if (!report.shareExpiresAt) return 'Works, with no end date.';
  const date = formatDate(report.shareExpiresAt);
  return hasShareLinkExpired(report) ? `Stopped working on ${date}.` : `Works until ${date}.`;
}
