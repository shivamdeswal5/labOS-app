'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { formatNumber, judge, latestOf, type TrendSeries } from '../../patient-record.formatter';
import { Sparkline } from './_components/sparkline';

interface ResultTilesProps {
  allSeries: TrendSeries[];
  chosenKey: string;
  onChoose: (key: string) => void;
}

/** The latest result of every test. What is outside normal stands open; the rest is one press away. */
export function ResultTiles({ allSeries, chosenKey, onChoose }: ResultTilesProps) {
  const [isRestOpen, setIsRestOpen] = useState(false);
  const abnormal = allSeries.filter((series) => latestOf(series).isOutOfRange);
  const rest = allSeries.filter((series) => !latestOf(series).isOutOfRange);
  const days = new Set(abnormal.map((series) => formatDate(latestOf(series).measuredAt)));

  const toTiles = (group: TrendSeries[]) => (
    <div className="-mx-3 grid gap-x-5 gap-y-1 md:grid-cols-2">
      {group.map((series) => (
        <ResultTile key={series.key} series={series} isChosen={series.key === chosenKey} onChoose={() => onChoose(series.key)} />
      ))}
    </div>
  );

  return (
    <section>
      {abnormal.length > 0 && (
        <>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">
            {abnormal.length} outside normal{days.size === 1 && ` on ${[...days][0]}`}
          </h2>
          {toTiles(abnormal)}
        </>
      )}
      {rest.length > 0 && (
        <>
          <Button type="button" variant="ghost" aria-expanded={isRestOpen} onClick={() => setIsRestOpen(!isRestOpen)} className="-ml-2 px-2 text-primary">
            <ChevronRight className={cn('size-4.5 transition-transform', isRestOpen && 'rotate-90')} />
            {rest.length} {abnormal.length > 0 ? 'other ' : ''}
            {rest.length === 1 ? 'result' : 'results'}
          </Button>
          {isRestOpen && toTiles(rest)}
        </>
      )}
    </section>
  );
}

function ResultTile({ series, isChosen, onChoose }: { series: TrendSeries; isChosen: boolean; onChoose: () => void }) {
  const latest = latestOf(series);
  const previous = series.points.at(-2);
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      onClick={onChoose}
      className="grid min-h-16 grid-cols-[minmax(0,1fr)_72px_minmax(64px,auto)] items-center gap-3 rounded-[14px] px-3 py-2 text-left hover:bg-accent aria-pressed:bg-chosen"
    >
      <span className="min-w-0">
        <span className="block leading-tight font-medium">{series.name}</span>
        <span className="text-sm text-muted-foreground">{previous ? `was ${formatNumber(previous.value)}` : 'First result'}</span>
      </span>
      <Sparkline series={series} />
      <span className="text-right">
        <span className="block text-xl leading-tight font-semibold tracking-tight whitespace-nowrap">{formatNumber(latest.value)}</span>
        <span className={cn('block text-sm', latest.isOutOfRange ? 'font-semibold text-caution' : 'text-muted-foreground')}>{judge(latest, series)}</span>
      </span>
    </button>
  );
}
