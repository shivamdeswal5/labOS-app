import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { ListedReport } from '@/features/reports/reports.interface';
import { isReadyToSign } from '@/lib/report-progress';
import { hasAbnormalResult, rulesFor } from '@/lib/report-status';
import { cn } from '@/lib/utils';
import { DUE_CLASSES } from '../../../../today.constants';
import { describeDue, describeMoneyDue, describeProgress, listTestNames } from '../../../../today.formatter';

interface ReportCardProps {
  report: ListedReport;
  now: number;
}

/** Text wraps here instead of being cut: a finger cannot hover to read the rest. */
export function ReportCard({ report, now }: ReportCardProps) {
  const due = describeDue(report, now);
  const moneyDue = describeMoneyDue(report);
  const isAbnormal = hasAbnormalResult(report);

  return (
    <Link href={`/reports/${report.id}/${rulesFor(report).nextStep.page}`} className="block px-5 py-3 active:bg-accent sm:px-7">
      <span className="flex justify-between gap-3">
        <span className="min-w-0 font-semibold wrap-anywhere">{report.patient.name}</span>
        <span className={cn('text-sm font-semibold whitespace-nowrap', DUE_CLASSES[due.tone])}>{due.text}</span>
      </span>
      <span className="mt-0.5 flex justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{listTestNames(report)}</span>
        <span className={cn('whitespace-nowrap', isReadyToSign(report) && 'font-semibold text-primary')}>{describeProgress(report, now)}</span>
      </span>
      {(isAbnormal || moneyDue) && (
        <span className="mt-1.5 flex items-center gap-2.5">
          {isAbnormal && <Badge variant="warning">Abnormal</Badge>}
          {moneyDue && <span className="text-sm font-semibold text-caution">{moneyDue}</span>}
        </span>
      )}
    </Link>
  );
}
