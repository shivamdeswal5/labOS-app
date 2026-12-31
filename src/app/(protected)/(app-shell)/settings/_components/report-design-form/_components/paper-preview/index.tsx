import { ReportLetterhead } from '@/components/shared/report-letterhead';
import type { LabPrintSettings, LabProfile } from '@/features/labs/labs.interface';
import { hasPrintedFooter, hasPrintedHeader } from '@/lib/stationery';

interface PaperPreviewProps {
  lab: LabProfile;
  footerNote: string;
  printSettings: LabPrintSettings;
}

const A4_HEIGHT_MM = 297;
const LINE_WIDTHS = ['60%', '40%', '100%', '100%', '90%', '100%', '84%'];
const heightOf = (mm: number) => ({ height: `${(mm / A4_HEIGHT_MM) * 100}%` });

/** One small sheet: what Pathiq prints, and what it leaves empty for the lab's own paper. */
export function PaperPreview({ lab, footerNote, printSettings }: PaperPreviewProps) {
  const { stationeryType, headerMarginMm, footerMarginMm } = printSettings;
  return (
    <div className="mx-auto flex aspect-[210/297] w-full max-w-85 flex-col overflow-hidden bg-white text-zinc-600 shadow-raised">
      {hasPrintedHeader(stationeryType) ? (
        <p style={heightOf(headerMarginMm)} className="flex shrink-0 items-center justify-center bg-muted text-sm">
          Your printed letterhead, {headerMarginMm} mm
        </p>
      ) : (
        <div className="px-4 pt-4">
          <ReportLetterhead lab={lab} />
        </div>
      )}
      <div aria-hidden className="flex-1 space-y-2.5 p-4">
        {LINE_WIDTHS.map((width, index) => (
          <div key={index} style={{ width }} className="h-1.5 rounded-full bg-zinc-200" />
        ))}
      </div>
      {hasPrintedFooter(stationeryType) ? (
        <p style={heightOf(footerMarginMm)} className="flex shrink-0 items-center justify-center bg-muted text-sm">
          Your printed footer, {footerMarginMm} mm
        </p>
      ) : (
        <p className="px-4 pb-4 text-center text-xs wrap-anywhere">{footerNote}</p>
      )}
    </div>
  );
}
