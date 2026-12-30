import { ArrowDown, ArrowUp } from 'lucide-react';
import { formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { describeChange, describeRange, formatNumber, judge, latestOf, type TrendSeries } from '../../patient-record.formatter';
import { ResultChart } from '../result-chart';

const ICONS = { Low: ArrowDown, High: ArrowUp } as const;

/** One result large and how it changed. On a computer its line over the visits stands beside it. */
export function ResultStar({ series }: { series: TrendSeries }) {
  const latest = latestOf(series);
  const verdict = judge(latest, series);
  const Icon = verdict === 'Low' || verdict === 'High' ? ICONS[verdict] : null;

  return (
    <div className="flex flex-col gap-x-11 gap-y-6 sm:mt-8.5 lg:flex-row lg:items-center">
      <div aria-live="polite" className="lg:w-60 lg:shrink-0">
        <p className="text-base font-medium">
          {series.name}
          <span className="font-normal text-deep-muted">, {formatDate(latest.measuredAt)}</span>
        </p>
        <div className="mt-1 flex items-baseline gap-4 sm:mt-2.5 sm:block">
          <p className="flex items-baseline gap-2">
            <span className="text-[44px] leading-none font-medium tracking-[-0.045em] sm:text-[88px] sm:leading-[.95]">{formatNumber(latest.value)}</span>
            <span className="text-deep-muted">{series.unit}</span>
          </p>
          <p className={cn('flex items-center gap-1.5 text-[17px] font-semibold sm:mt-3.5', latest.isOutOfRange ? 'text-amber' : 'text-mint')}>
            {Icon && <Icon className="size-4" />}
            {verdict}
          </p>
        </div>
        <p className="mt-1.5 max-sm:text-sm">{describeChange(series)}</p>
        <p className="mt-0.5 hidden text-sm text-deep-muted sm:block">{describeRange(series)}</p>
      </div>
      <div className="hidden min-w-0 flex-1 sm:block">
        <ResultChart series={series} />
      </div>
    </div>
  );
}
