import { buildPatientReportUrl } from '@/lib/patient-report-url';
import type { SendableReport } from './send-whatsapp-modal.interface';

/** The message the patient receives. *Stars* are bold in WhatsApp. */
export function toReportMessage(report: SendableReport, labName: string): string {
  const testNames = report.reportPanels?.map(({ panel }) => panel?.name).filter(Boolean).join(', ');
  return [
    report.patient?.name ? `Dear *${report.patient.name}*,` : 'Hello,',
    `Your report *${report.reportNumber}* from *${labName}* is ready.`,
    testNames && `*Tests:* ${testNames}`,
    `Open your report here:\n${buildPatientReportUrl(report.shareToken)}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}
