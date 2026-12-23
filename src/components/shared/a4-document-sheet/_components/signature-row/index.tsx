import { ReportQrCode } from '@/components/ui/qr-code';
import type { SharedReport } from '@/features/reports/reports.interface';
import { buildPatientReportUrl } from '@/lib/patient-report-url';
import { rulesFor } from '@/lib/report-status';

interface SignatureRowProps {
  report: Pick<SharedReport, 'status' | 'shareToken' | 'signer'>;
}

/** Only the person who actually signed. Nothing records who entered results, so no technician is printed. */
export function SignatureRow({ report: { status, shareToken, signer } }: SignatureRowProps) {
  const { isSigned } = rulesFor({ status });

  return (
    <div className="print-avoid-break pt-4 border-t border-zinc-200 flex justify-between items-end gap-4">
      <div className="flex items-center gap-3">
        {isSigned && (
          <>
            <ReportQrCode value={buildPatientReportUrl(shareToken)} size={64} />
            <span className="text-[11px] font-semibold max-w-32 leading-tight">Scan to open this report online</span>
          </>
        )}
      </div>

      <div className="flex flex-col items-center min-w-36 text-center">
        <div className="h-8 flex items-center">
          {signer?.signatureUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- printed image data, nothing to optimise
            <img src={signer.signatureUrl} alt={`Signature of ${signer.fullName}`} className="max-h-7 max-w-36 object-contain" />
          )}
        </div>
        <div className="h-px w-36 bg-zinc-300 mb-1" />
        <span className="font-bold text-xs">{signer?.fullName ?? (isSigned ? 'Signer not recorded' : 'Not signed yet')}</span>
        {signer?.qualification && <span className="text-zinc-600 text-[11px]">{signer.qualification}</span>}
        {signer?.councilRegistrationNumber && (
          <span className="font-mono text-[10px] text-zinc-500">Regn. no. {signer.councilRegistrationNumber}</span>
        )}
      </div>
    </div>
  );
}
