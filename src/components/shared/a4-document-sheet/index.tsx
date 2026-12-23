import type { LabPrintSettings } from '@/features/labs/labs.interface';
import type { PrintedOutsourcedTest, PrintedPanel, ReportLetterhead as Letterhead, SharedReport } from '@/features/reports/reports.interface';
import { printedPanelsOf } from '@/lib/printed-parameter';
import { rulesFor } from '@/lib/report-status';
import { hasPrintedFooter, hasPrintedHeader, withPrintDefaults } from '@/lib/stationery';
import { cn } from '@/lib/utils';
import { DEFAULT_ACCENT_COLOR, ReportLetterhead } from '../report-letterhead';
import { BlankPaperArea } from './_components/blank-paper-area';
import { OutsourcedResults } from './_components/outsourced-results';
import { PanelResults } from './_components/panel-results';
import { PatientDetails } from './_components/patient-details';
import { SignatureRow } from './_components/signature-row';

/** Same text as the PDF (labOS-service report-pdf-generator). */
const DEFAULT_FOOTER_NOTE = 'Medical diagnostic report for clinical correlation. Not valid for medico-legal purposes.';

interface A4DocumentSheetProps {
  report: Omit<SharedReport, 'lab' | 'outsourcedTests'> & { signedPanels?: PrintedPanel[] | null };
  /** The lab that issued the report. Undefined while it loads. */
  lab: Letterhead | undefined;
  /** Tests sent to a referral laboratory. */
  outsourcedTests?: PrintedOutsourcedTest[];
  /** The paper in the printer. Left out, the lab's own header and footer are always shown: for patients and previews. */
  printSettings?: LabPrintSettings;
  /** On pre-printed paper, show the area that stays empty instead of the lab's header. */
  isBlankAreaVisible?: boolean;
}

/** The report as it is printed: the one layout for staff, for the live preview and for the patient's link. */
export function A4DocumentSheet({ report, lab, outsourcedTests = [], printSettings, isBlankAreaVisible = false }: A4DocumentSheetProps) {
  const { stationeryType, headerMarginMm, footerMarginMm } = printSettings ?? withPrintDefaults(null);
  const isHeaderPrinted = hasPrintedHeader(stationeryType);
  const isFooterPrinted = hasPrintedFooter(stationeryType);
  const accentColor = lab?.accentColor || DEFAULT_ACCENT_COLOR;
  const { isSigned } = rulesFor(report);

  return (
    <div
      id="printSheet"
      className={cn(
        'w-full max-w-[820px] bg-white text-zinc-900 shadow-xl p-6 sm:p-10 flex flex-col gap-5 border border-zinc-200 print:shadow-none print:border-none print:px-10 print:m-0 print:max-w-none',
        isHeaderPrinted ? 'print:pt-0' : 'print:pt-8',
        isFooterPrinted ? 'print:pb-0' : 'print:pb-8',
        !isSigned && 'draft-watermark',
      )}
    >
      {isHeaderPrinted && <BlankPaperArea edge="top" heightMm={headerMarginMm} isVisibleOnScreen={isBlankAreaVisible} />}
      {!(isHeaderPrinted && isBlankAreaVisible) && (
        <div className={cn(isHeaderPrinted && 'print:hidden')}>
          <ReportLetterhead lab={lab} />
        </div>
      )}

      <PatientDetails report={report} />

      {printedPanelsOf(report).map((panel) => (
        <PanelResults key={panel.id} panel={panel} values={report.values} patientSex={report.patient?.sex} accentColor={accentColor} />
      ))}

      {outsourcedTests.length > 0 && <OutsourcedResults tests={outsourcedTests} />}

      {report.remarks?.trim() && (
        <div className="print-avoid-break bg-zinc-50 p-3 rounded-lg border border-zinc-200 text-xs text-zinc-800">
          <p className="font-bold mb-1">Remarks</p>
          <p className="leading-relaxed whitespace-pre-wrap">{report.remarks.trim()}</p>
        </div>
      )}

      <SignatureRow report={report} />

      {isFooterPrinted ? (
        <BlankPaperArea edge="bottom" heightMm={footerMarginMm} isVisibleOnScreen={isBlankAreaVisible} />
      ) : (
        <div className="pt-2 border-t border-zinc-200 text-center text-zinc-500 text-[10px] space-y-0.5">
          <p>{lab?.footerNote || DEFAULT_FOOTER_NOTE}</p>
          <p>{isSigned ? 'End of report' : 'Draft: not signed yet. Do not use for treatment.'}</p>
        </div>
      )}
    </div>
  );
}
