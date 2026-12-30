import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { PageHero } from '@/components/layout/page-hero';
import { Button } from '@/components/ui/button';
import type { ReportWithDetails } from '@/features/reports/reports.interface';
import { describeAgeAndSex } from '@/lib/patient-age';
import { printedPanelsOf } from '@/lib/printed-parameter';
import type { GroupedResults } from '@/lib/read-results';
import { cn } from '@/lib/utils';
import { describeSigning, type WayBack } from '../../report-preview.formatter';

interface ReportHeroProps {
  report: ReportWithDetails;
  results: GroupedResults;
  wayBack: WayBack;
  isPaperShown: boolean;
  onPaperToggle: () => void;
}

/** Whose report it is and how many results need attention. */
export function ReportHero({ report, results, wayBack, isPaperShown, onPaperToggle }: ReportHeroProps) {
  const name = report.patient?.name;
  const who = describeAgeAndSex(report.patient);
  const { critical, outside, normal, notChecked } = results;

  return (
    <>
      <div data-record-open className="sticky top-0 z-20 flex items-center gap-0.5 bg-deep py-1.5 pr-3 pl-1 text-deep-foreground sm:hidden print:hidden">
        <Button asChild variant="ghost" size="icon" className="hover:bg-white/10">
          <Link href={wayBack.href} aria-label={`Back to ${wayBack.label}`}>
            <ChevronLeft className="size-6" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <p className="text-lg leading-tight font-semibold wrap-anywhere">{name}</p>
          <p className="text-sm text-deep-muted">{who}</p>
        </div>
        <Button type="button" variant="onDeep" onClick={onPaperToggle}>
          {isPaperShown ? 'Results' : 'A4 page'}
        </Button>
      </div>

      <PageHero className="max-sm:pt-2 max-sm:pb-10 sm:pt-1">
        <div className="hidden sm:block">
          <Link href={wayBack.href} className="-ml-1.5 inline-flex min-h-11 items-center gap-1 rounded-lg pr-2.5 font-medium text-deep-muted hover:text-white">
            <ChevronLeft className="size-5" />
            {wayBack.label}
          </Link>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:gap-y-5">
          <div className="hidden min-w-0 sm:block">
            <h1 className="text-[44px] leading-[1.05] font-medium tracking-[-0.03em] wrap-anywhere">{name}</h1>
            <p className="mt-2.5 text-base text-deep-muted">
              {who}. Report {report.reportNumber}, {describeSigning(report)}
            </p>
          </div>
          <div className="sm:hidden">
            <p className="text-lg leading-snug font-medium">{printedPanelsOf(report).map((panel) => panel.name).join(', ')}</p>
            <p className="text-sm text-deep-muted">
              Report {report.reportNumber}, {describeSigning(report)}
            </p>
          </div>
          <dl className="flex flex-wrap gap-x-7 gap-y-2">
            <Count value={critical.length} label="critical" lineClass={critical.length > 0 ? 'border-coral' : 'border-white/35'} />
            <Count value={outside.length} label="outside normal" lineClass={outside.length > 0 ? 'border-amber' : 'border-white/35'} />
            <Count value={normal.length} label="normal" lineClass="border-[#7fd1cb]" />
            {notChecked.length > 0 && <Count value={notChecked.length} label="not checked" lineClass="border-white/35" />}
          </dl>
        </div>
      </PageHero>
    </>
  );
}

function Count({ value, label, lineClass }: { value: number; label: string; lineClass: string }) {
  return (
    <div className={cn('flex items-baseline gap-1.5 border-l-3 pl-2 sm:flex-col-reverse sm:items-start sm:gap-0 sm:pl-3.5', lineClass)}>
      <dt className="text-sm text-deep-muted max-sm:order-last sm:mt-1">{label}</dt>
      <dd className="text-xl leading-none sm:text-4xl font-medium tracking-tight">{value}</dd>
    </div>
  );
}
