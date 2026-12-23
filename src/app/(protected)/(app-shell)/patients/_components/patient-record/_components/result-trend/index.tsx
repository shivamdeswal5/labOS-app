'use client';

import { useState } from 'react';
import { Select } from '@/components/ui/select';
import type { SexEnum } from '@/features/patients/patients.interface';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { TrendLine } from './_components/trend-line';
import { describeChange, describeRange, toTrendSeries } from './result-trend.formatter';

interface ResultTrendProps {
  reports: DetailedReport[];
  sex?: SexEnum;
}

/** How one test changed over the patient's visits, from signed reports only. */
export function ResultTrend({ reports, sex }: ResultTrendProps) {
  const allSeries = toTrendSeries(reports, sex);
  const [selectedKey, setSelectedKey] = useState('');
  const series = allSeries.find((candidate) => candidate.key === selectedKey) ?? allSeries[0];

  if (!series) {
    return (
      <p className="p-6 bg-card rounded-xl border border-border text-center text-xs text-muted-foreground">
        Results over time appear here after the first signed report with a number in it.
      </p>
    );
  }

  return (
    <section className="p-4 bg-card rounded-xl border border-border shadow-sm space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">Results over time</h3>
        <span className="text-muted-foreground">{describeChange(series.points)}</span>
      </div>
      <Select aria-label="Test" value={series.key} onChange={(event) => setSelectedKey(event.target.value)}>
        {allSeries.map((candidate) => (
          <option key={candidate.key} value={candidate.key}>
            {candidate.label}, {candidate.points.length} {candidate.points.length === 1 ? 'result' : 'results'}
          </option>
        ))}
      </Select>
      <TrendLine series={series} />
      <p className="text-muted-foreground">{describeRange(series) ?? 'No numeric normal range is set for this test.'}</p>
      <ul className="divide-y divide-border border-t border-border">
        {[...series.points].reverse().map((point) => (
          <li key={point.reportNumber} className="flex justify-between gap-2 py-1.5">
            <span className="text-muted-foreground">
              {formatDate(point.measuredAt)} · <span className="font-mono">{point.reportNumber}</span>
            </span>
            <span className={cn('font-mono font-semibold', point.isOutOfRange ? 'text-red-700 dark:text-red-400' : 'text-foreground')}>
              {point.value} {series.unit}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
