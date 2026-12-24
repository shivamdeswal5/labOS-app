import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { CutText } from '@/components/shared/cut-text';
import { Badge } from '@/components/ui/badge';
import type { ListedReport } from '@/features/reports/reports.interface';
import { describeAgeAndSex } from '@/lib/patient-age';
import { isReadyToSign } from '@/lib/report-progress';
import { hasAbnormalResult, rulesFor } from '@/lib/report-status';
import { describeSpecimens } from '@/lib/specimen-label';
import { cn } from '@/lib/utils';
import { DUE_CLASSES } from '../../../../today.constants';
import { describeDue, describeMoneyDue, describeProgress, listTestNames } from '../../../../today.formatter';

interface ReportRowProps {
  report: ListedReport;
  now: number;
}

export function ReportRow({ report, now }: ReportRowProps) {
  const { patient, refByDoctor } = report;
  const due = describeDue(report, now);
  const moneyDue = describeMoneyDue(report);
  const isReady = isReadyToSign(report);

  return (
    <Link
      href={`/reports/${report.id}/${rulesFor(report).nextStep.page}`}
      className="mx-3 grid min-h-17 grid-cols-[minmax(170px,1.15fr)_minmax(200px,1.5fr)_128px_150px_132px] items-center gap-x-6 rounded-[14px] px-4 py-1.5 hover:bg-accent"
    >
      <span className="min-w-0">
        <CutText className="text-base font-semibold">{patient.name}</CutText>
        <CutText className="text-sm text-muted-foreground">{[describeAgeAndSex(patient), patient.phone].filter(Boolean).join(', ')}</CutText>
      </span>
      <span className="min-w-0">
        <CutText>{listTestNames(report)}</CutText>
        <CutText className="text-sm text-muted-foreground">{`${describeSpecimens(report.reportPanels)}, ${refByDoctor?.name ?? 'no doctor'}`}</CutText>
      </span>
      <span className={cn('font-semibold whitespace-nowrap', DUE_CLASSES[due.tone])}>{due.text}</span>
      <span className="space-y-0.5">
        <span className={cn('block', isReady && 'font-semibold text-primary')}>{describeProgress(report, now)}</span>
        {hasAbnormalResult(report) && <Badge variant="warning">Abnormal</Badge>}
        {moneyDue && <span className="block text-sm font-semibold text-caution">{moneyDue}</span>}
      </span>
      <span className="flex items-center gap-1 justify-self-end font-semibold whitespace-nowrap text-primary">
        {isReady && 'Check and sign'}
        <ChevronRight className="size-4" />
      </span>
    </Link>
  );
}
