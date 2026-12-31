import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { CutText } from '@/components/shared/cut-text';
import { Badge } from '@/components/ui/badge';
import { SampleTube } from '@/components/ui/sample-tube';
import type { ListedReport } from '@/features/reports/reports.interface';
import { shortDoctorName } from '@/lib/doctor-name';
import { describeAgeAndSex } from '@/lib/patient-age';
import { formatPhone } from '@/lib/phone';
import { describeDue, describeProgress, isReadyToSign } from '@/lib/report-progress';
import { rulesFor } from '@/lib/report-status';
import { cn } from '@/lib/utils';
import { DUE_CLASSES } from '../../../../today.constants';
import { describeMoneyDue, listSpecimens, listTestNames } from '../../../../today.formatter';

interface ReportRowProps {
  report: ListedReport;
  now: number;
}

const levelOf = ({ enteredResultCount, expectedResultCount }: ListedReport) => (expectedResultCount > 0 ? enteredResultCount / expectedResultCount : 0);

export function ReportRow({ report, now }: ReportRowProps) {
  const { patient, doctorName } = report;
  const due = describeDue(report, now);
  const moneyDue = describeMoneyDue(report);
  const isReady = isReadyToSign(report);
  /** Only the first: the line beside it names every tube. */
  const specimen = report.tests.flatMap(({ specimens }) => specimens)[0];

  return (
    <Link
      href={`/reports/${report.id}/${rulesFor(report).nextStep.page}`}
      className="mx-3 grid min-h-17 grid-cols-[1.5rem_minmax(170px,1.15fr)_minmax(200px,1.5fr)_128px_150px_132px] items-center gap-x-5 rounded-[14px] px-4 py-1.5 hover:bg-accent"
    >
      <span className="flex justify-center">{specimen && <SampleTube specimen={specimen} level={levelOf(report)} className="h-9" />}</span>
      <span className="min-w-0">
        <CutText className="text-base font-semibold">{patient.name}</CutText>
        <CutText className="text-sm text-muted-foreground">{[describeAgeAndSex(patient), patient.phone && formatPhone(patient.phone)].filter(Boolean).join(', ')}</CutText>
      </span>
      <span className="min-w-0">
        <CutText>{listTestNames(report)}</CutText>
        <CutText className="text-sm text-muted-foreground">{`${doctorName ? shortDoctorName(doctorName) : 'No doctor'} · ${listSpecimens(report)}`}</CutText>
      </span>
      <span className={cn('font-semibold whitespace-nowrap', DUE_CLASSES[due.tone])}>{due.text}</span>
      <span className="space-y-0.5">
        <span className={cn('block', isReady && 'font-semibold text-primary')}>{describeProgress(report, now)}</span>
        {report.hasAbnormalResult && <Badge variant="warning">Abnormal</Badge>}
        {moneyDue && <span className="block text-sm font-semibold text-caution">{moneyDue}</span>}
      </span>
      <span className="flex items-center gap-1 justify-self-end font-semibold whitespace-nowrap text-primary">
        {isReady && 'Check and sign'}
        <ChevronRight className="size-4" />
      </span>
    </Link>
  );
}
