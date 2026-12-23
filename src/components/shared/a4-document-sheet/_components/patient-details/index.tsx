import type { ReactNode } from 'react';
import { ReportBarcode } from '@/components/ui/barcode';
import type { SharedReport } from '@/features/reports/reports.interface';
import { formatDateTime } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';

interface PatientDetailsProps {
  report: Pick<SharedReport, 'reportNumber' | 'patient' | 'refByDoctor' | 'sampleCollectedAt' | 'finalizedAt'>;
}

export function PatientDetails({ report }: PatientDetailsProps) {
  const { patient, refByDoctor, reportNumber, sampleCollectedAt, finalizedAt } = report;

  return (
    <div className="bg-zinc-50 p-3.5 rounded-lg border border-zinc-200 text-xs flex justify-between gap-4">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 flex-1">
        <Detail label="Patient">
          <span className="text-sm font-bold">{patient?.name ?? 'Not recorded'}</span>
        </Detail>
        <Detail label="Age / sex">{describeAgeAndSex(patient)}</Detail>
        <Detail label="Patient number">{patient?.patientNumber ?? 'Not recorded'}</Detail>
        <Detail label="Referred by">{refByDoctor?.name ?? 'Self'}</Detail>
        {/* Only recorded times: a medical report must never show a guessed one. */}
        <Detail label="Sample collected">{sampleCollectedAt ? formatDateTime(sampleCollectedAt) : 'Not recorded'}</Detail>
        <Detail label="Reported">{finalizedAt ? formatDateTime(finalizedAt) : 'Not signed yet'}</Detail>
      </dl>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-[10px] font-semibold text-zinc-500">Report number</span>
        <ReportBarcode value={reportNumber} width={1.2} height={24} />
        <span className="font-mono text-[11px] font-bold">{reportNumber}</span>
      </div>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold text-zinc-500">{label}</dt>
      <dd className="font-medium text-zinc-900">{children}</dd>
    </div>
  );
}
