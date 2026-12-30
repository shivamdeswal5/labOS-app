import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { PageHero } from '@/components/layout/page-hero';
import { WorkSheet } from '@/components/layout/work-sheet';
import { CriticalCall } from '@/components/shared/critical-call';
import { ResultVerdict } from '@/components/shared/result-line';
import { Button } from '@/components/ui/button';
import type { ListedReport, ReportWithDetails } from '@/features/reports/reports.interface';
import { formatMoment } from '@/lib/formatters';
import { readResults } from '@/lib/read-results';

/** After signing: what was signed, a doctor still to phone, and the next sample. */
export function SignedReport({ report, next }: { report: ReportWithDetails; next?: ListedReport }) {
  return (
    <>
      <PageHero className="sm:pt-1">
        <Link href="/" className="-ml-1.5 inline-flex min-h-11 items-center gap-1 rounded-lg pr-2.5 font-medium text-deep-muted hover:text-white">
          <ChevronLeft className="size-5" />
          Today
        </Link>
      </PageHero>
      <WorkSheet className="flex flex-wrap content-start gap-x-16 gap-y-9 px-5 py-7 sm:p-10">
        <div className="max-w-130 flex-[1_1_280px]">
          <div className="border-t-2 border-signed pt-4">
            <h1 className="text-[32px] leading-tight font-medium tracking-tight wrap-anywhere">{report.patient?.name}’s report is signed</h1>
            <p className="mt-2.5 text-muted-foreground">
              {report.finalizedAt && `Signed ${formatMoment(report.finalizedAt)}. `}Results are locked. Any change needs a recorded amendment.
            </p>
          </div>
          <div className="mt-5">
            <CriticalCall report={report} />
          </div>
          <div className="mt-6 flex flex-wrap gap-2.5 *:flex-auto">
            {next && (
              <Button asChild className="h-auto min-h-12 whitespace-normal sm:min-h-11">
                <Link href={`/reports/${next.id}/entry`}>Open next: {next.patient.name}</Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href={`/reports/${report.id}/preview`}>View, print, send</Link>
            </Button>
          </div>
        </div>
        <section className="max-w-115 flex-[1_1_280px]">
          <h2 className="mb-2 text-lg font-semibold">What was signed</h2>
          {readResults(report).map((result) => (
            <div key={result.id} className="flex items-baseline gap-3 border-t border-border/60 py-2">
              <span className="min-w-0 flex-1">{result.name}</span>
              <strong className="font-semibold wrap-anywhere">{result.value}</strong>
              <span className="min-w-25 text-right">
                {result.status === 'EMPTY' ? (
                  <span className="text-muted-foreground">No result</span>
                ) : (
                  result.scale && <ResultVerdict result={{ ...result, scale: null }} className="justify-end" />
                )}
              </span>
            </div>
          ))}
        </section>
      </WorkSheet>
    </>
  );
}
