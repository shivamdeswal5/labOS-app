import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useNow } from '@/hooks/use-now';
import type { ListedReport } from '@/features/reports/reports.interface';
import { describeDue, describeProgress } from '@/lib/report-progress';
import { cn } from '@/lib/utils';

const showInRow = (node: HTMLElement | null) => node?.scrollIntoView({ block: 'nearest', inline: 'nearest' });

/** The samples waiting, soonest due first, so the next one is opened without going back to Today. Not on a phone. */
export function SampleQueue({ samples, currentId }: { samples: ListedReport[]; currentId: string }) {
  const now = useNow();
  return (
    <div className="hidden items-center gap-3 bg-deep px-6 pt-1 pb-21 text-deep-foreground sm:flex">
      <Link href="/" className="inline-flex min-h-11 items-center gap-1 rounded-lg pr-2.5 font-medium text-deep-muted hover:text-white">
        <ChevronLeft className="size-5" />
        Today
      </Link>
      <nav aria-label="Samples, soonest due first" className="flex min-h-19 min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none]">
        {samples.map((sample) => {
          const isCurrent = sample.id === currentId;
          const due = describeDue(sample, now);
          return (
            <Link
              key={sample.id}
              ref={isCurrent ? showInRow : undefined}
              href={`/reports/${sample.id}/entry`}
              aria-current={isCurrent ? 'page' : undefined}
              className={cn('w-56 shrink-0 rounded-[14px] px-3.5 py-2 hover:bg-white/8', isCurrent && 'bg-white/14 hover:bg-white/14')}
            >
              <span className="block truncate font-semibold">{sample.patient.name}</span>
              <span className="block truncate text-sm text-deep-muted">{sample.tests.map(({ name }) => name).join(', ')}</span>
              <span className="block truncate text-sm">
                {due.tone === 'late' && <strong className="font-semibold text-[#ffb1a7]">{due.text}, </strong>}
                {describeProgress(sample, now)}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
