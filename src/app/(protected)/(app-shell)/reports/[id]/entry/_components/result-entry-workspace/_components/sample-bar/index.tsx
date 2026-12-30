import Link from 'next/link';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { DetailedReport, ListedReport } from '@/features/reports/reports.interface';
import { describeAgeAndSex } from '@/lib/patient-age';
import type { ReadResult } from '@/lib/read-results';
import { goToResult } from '../../result-field';
import type { OpenSamples } from '../../use-open-samples';

/** Phone only: whose results these are, always in sight, and the samples before and after. */
export function SampleBar({ report, openSamples: { previous, next } }: { report: DetailedReport; openSamples: OpenSamples }) {
  return (
    <div data-record-open className="sticky top-0 z-20 flex min-h-14 items-center gap-0.5 bg-deep pr-1 pl-1 text-deep-foreground sm:hidden">
      <Button asChild variant="ghost" size="icon" className="hover:bg-white/10">
        <Link href="/" aria-label="Back to Today">
          <ChevronLeft className="size-6" />
        </Link>
      </Button>
      <div className="min-w-0 flex-1">
        <p className="text-lg leading-tight font-semibold wrap-anywhere">{report.patient?.name || 'Patient name missing'}</p>
        <p className="text-sm text-deep-muted">{describeAgeAndSex(report.patient)}</p>
      </div>
      <SampleStep sample={previous} label="Previous sample" />
      <SampleStep sample={next} label="Next sample" isNext />
    </div>
  );
}

function SampleStep({ sample, label, isNext }: { sample?: ListedReport; label: string; isNext?: boolean }) {
  if (!sample) return null;
  const Icon = isNext ? ChevronRight : ChevronLeft;
  return (
    <Button asChild variant="onDeep" size="icon" className="ml-1">
      <Link href={`/reports/${sample.id}/entry`} aria-label={`${label}, ${sample.patient.name}`}>
        <Icon className="size-5" />
      </Link>
    </Button>
  );
}

/** Phone only: a critical result stays in sight however far the list is scrolled. */
export function CriticalBar({ critical }: { critical: ReadResult[] }) {
  const [first] = critical;
  return (
    <button
      type="button"
      onClick={() => goToResult(first.id)}
      className="sticky top-14 z-20 flex min-h-11 w-full items-center justify-between gap-3 bg-[#c62f26] px-4 text-left font-semibold text-white sm:hidden"
    >
      {critical.length === 1 ? `${first.name} ${first.value}, critical` : `${critical.length} critical results`}
      <span className="flex items-center gap-1 text-sm">
        Show
        <ChevronDown className="size-4.5" />
      </span>
    </button>
  );
}
