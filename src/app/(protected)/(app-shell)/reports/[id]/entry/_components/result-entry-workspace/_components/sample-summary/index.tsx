import { SampleTube } from '@/components/ui/sample-tube';
import type { DetailedReport, ListedReport } from '@/features/reports/reports.interface';
import { useNow } from '@/hooks/use-now';
import { describeAgeAndSex } from '@/lib/patient-age';
import type { GroupedResults, ReadResult } from '@/lib/read-results';
import { describeDue } from '@/lib/report-progress';
import { cn } from '@/lib/utils';
import { goToResult } from '../../result-field';

interface SampleSummaryProps {
  report: DetailedReport;
  /** The same report in the list of open samples: only the list knows when it is due. */
  dueSample?: ListedReport;
  results: ReadResult[];
  groups: GroupedResults;
}

const toneOf = ({ status, isOutOfRange }: ReadResult) =>
  status === 'PANIC' ? 'bg-coral' : isOutOfRange ? 'bg-amber' : status === 'NORMAL' ? 'bg-[#7fd1cb]' : status === 'EMPTY' ? 'bg-white/20' : 'bg-[#a9bcc0]';

/** The sample in hand: its tube, its tests, and one mark for each result. On a computer it stays above the rows. */
export function SampleSummary({ report, dueSample, results, groups }: SampleSummaryProps) {
  const now = useNow();
  const panels = report.reportPanels.map(({ panel }) => panel);
  const tests = panels.map(({ name }) => name).join(', ');
  const specimens = [...new Set(panels.flatMap((panel) => panel.specimens))];
  const due = dueSample && describeDue(dueSample, now);
  const { critical, outside, normal, notChecked, empty } = groups;
  const counts = [
    { count: critical.length, label: 'critical', tone: 'bg-coral' },
    { count: outside.length, label: 'outside normal', tone: 'bg-amber' },
    { count: notChecked.length, label: 'not checked', tone: 'bg-[#a9bcc0]' },
    { count: normal.length, label: 'normal', tone: 'bg-[#7fd1cb]' },
    { count: empty.length, label: 'to enter', tone: 'bg-white/30' },
  ].filter(({ count }) => count > 0);
  const dueText = due && <span className={cn('whitespace-nowrap', due.tone === 'late' && 'font-semibold text-[#ffb1a7]')}>{due.text}</span>;

  return (
    <header className="bg-deep px-4 pt-1.5 pb-12 text-deep-foreground sm:sticky sm:top-18 sm:z-10 sm:rounded-t-3xl sm:bg-[#0a4650] sm:px-7 sm:pt-4.5 sm:pb-4">
      <div className="flex items-center gap-4">
        {specimens.map((specimen) => (
          <SampleTube key={specimen} specimen={specimen} level={results.length > 0 ? 1 - empty.length / results.length : 0} className="max-sm:not-first:hidden" />
        ))}
        <div className="min-w-0 flex-1 sm:hidden">
          <h1 className="text-lg leading-snug font-medium">{tests}</h1>
          <p className="text-sm text-deep-muted">
            {dueText}
            {due && ', '}
            {/* Several names would push the results off the screen; the card below has them all. */}
            {specimens.length > 1 ? `${specimens.length} samples` : specimens[0] || 'Sample not set'}
          </p>
        </div>
        <div className="hidden min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 sm:flex">
          <h1 className="text-[34px] leading-tight font-medium tracking-tight wrap-anywhere">{report.patient?.name || 'Patient name missing'}</h1>
          <p className="min-w-48 flex-1 text-sm text-deep-muted">
            {describeAgeAndSex(report.patient)}
            <br />
            {tests}, {specimens.join('; ') || 'sample not set'}
          </p>
        </div>
        <span className="hidden sm:block">{dueText}</span>
        {critical.length > 0 && (
          <button
            type="button"
            onClick={() => goToResult(critical[0].id)}
            className="hidden min-h-11 rounded-lg bg-[#d63a30] px-4 font-semibold whitespace-nowrap text-white sm:block"
          >
            {critical.length} critical
          </button>
        )}
      </div>

      <div aria-hidden className="mt-3 flex gap-0.75 sm:mt-4">
        {results.map((result) => (
          <span key={result.id} className={cn('h-1.5 flex-1 rounded-full transition-colors', toneOf(result))} />
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4.5 gap-y-1 text-sm">
        {counts.map(({ count, label, tone }) => (
          <li key={label} className="flex items-center gap-1.5 whitespace-nowrap">
            <span aria-hidden className={cn('size-2.5 rounded-[3px]', tone)} />
            <strong className="font-semibold">{count}</strong> {label}
          </li>
        ))}
      </ul>
    </header>
  );
}
