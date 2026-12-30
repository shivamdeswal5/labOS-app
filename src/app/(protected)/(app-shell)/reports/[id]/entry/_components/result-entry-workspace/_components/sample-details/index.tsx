import Link from 'next/link';
import { SideSection } from '@/components/layout/side-section';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatDate, formatMoment } from '@/lib/formatters';
import { sampledAt } from '@/lib/sampled-at';

interface SampleDetailsProps {
  report: DetailedReport;
  lastSampledAt?: string;
  /** The earlier reports could not be loaded, which must not read as "first visit". */
  hasLastFailed: boolean;
}

export function SampleDetails({ report, lastSampledAt, hasLastFailed }: SampleDetailsProps) {
  const details = [
    ['Report', report.reportNumber],
    ['Taken', formatMoment(sampledAt(report))],
    ['Last visit', lastSampledAt ? formatDate(lastSampledAt) : hasLastFailed ? 'Could not be loaded' : 'No earlier result'],
    ['Doctor', report.refByDoctor?.name ?? 'No doctor'],
  ];

  const specimens = [...new Set(report.reportPanels.flatMap(({ panel }) => panel.specimens))];

  return (
    <SideSection aria-label="Sample">
      <dl className="grid grid-cols-2 gap-4">
        {details.map(([term, value]) => (
          <div key={term} className="min-w-0">
            <dt className="text-sm text-muted-foreground">{term}</dt>
            <dd className="font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
        {specimens.length > 1 && (
          <div className="col-span-2 sm:hidden">
            <dt className="text-sm text-muted-foreground">Samples</dt>
            {specimens.map((specimen) => (
              <dd key={specimen} className="font-medium">
                {specimen}
              </dd>
            ))}
          </div>
        )}
      </dl>
      <Link href={`/reports/${report.id}/preview`} className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
        See the printed page
      </Link>
    </SideSection>
  );
}
