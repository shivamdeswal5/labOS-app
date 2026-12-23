import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { SharedReport } from '@/features/reports/reports.interface';
import { buildPatientReportUrl } from '@/lib/patient-report-url';
import { TEXTS } from '../../smart-summary.constants';
import type { SummaryLanguage } from '../../smart-summary.interface';

interface DoctorCalloutProps {
  token: string;
  report: SharedReport;
  language: SummaryLanguage;
  recommendation: string;
}

export function DoctorCallout({ token, report, language, recommendation }: DoctorCalloutProps) {
  const texts = TEXTS[language];

  const sendReport = () => {
    const greeting = report.refByDoctor?.name ? `Hello ${report.refByDoctor.name},` : 'Hello,';
    const owner = report.patient?.name ? ` of ${report.patient.name}` : '';
    const message = `${greeting}\n\nHere is the lab report${owner} (${report.reportNumber}):\n${buildPatientReportUrl(token)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  return (
    <section className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card rounded-xl border border-border">
      <div className="text-sm">
        <h3 className="font-semibold">{texts.talkToDoctor}</h3>
        <p className="mt-0.5 text-muted-foreground">{recommendation}</p>
      </div>
      <Button type="button" onClick={sendReport} className="gap-1.5 shrink-0">
        <WhatsAppIcon className="w-4 h-4" />
        {texts.send}
      </Button>
    </section>
  );
}
