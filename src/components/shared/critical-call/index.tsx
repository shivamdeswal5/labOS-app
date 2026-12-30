import { DoctorToPhone } from '@/components/shared/doctor-to-phone';
import type { ReportWithDetails } from '@/features/reports/reports.interface';
import { formatMoment } from '@/lib/formatters';
import { SideSection } from '@/components/layout/side-section';

/** Who has to be phoned about a critical result, and after that who phoned and when. */
export function CriticalCall({ report }: { report: ReportWithDetails }) {
  const { criticalResults, criticalToldAt, criticalToldByName, refByDoctor, patient } = report;
  if (!criticalResults) return null;

  const person = refByDoctor ? 'Doctor' : 'Patient';
  if (criticalToldAt) {
    return (
      <SideSection role="status">
        <p className="font-semibold text-signed">
          {person} told, {formatMoment(criticalToldAt)}
        </p>
        <p className="text-muted-foreground">{criticalToldByName} phoned about the critical result</p>
      </SideSection>
    );
  }
  return (
    <DoctorToPhone
      item={{
        reportId: report.id,
        patientName: patient?.name ?? 'the patient',
        patientPhone: patient?.phone ?? null,
        doctorId: refByDoctor?.id ?? null,
        doctorName: refByDoctor?.name ?? null,
        doctorPhone: refByDoctor?.phone ?? null,
        results: criticalResults,
      }}
    />
  );
}
