import type { DetailedReport } from '@/features/reports/reports.interface';
import { formatDate } from '@/lib/formatters';
import { printedPanelsOf } from '@/lib/printed-parameter';
import type { ReadResult } from '@/lib/read-results';
import type { LastResults } from '../../find-last-results';
import { focusNextResult } from '../../result-field';
import { ResultRow } from './_components/result-row';

interface ResultRowsProps {
  report: DetailedReport;
  results: ReadResult[];
  last: LastResults | null;
  onValueChange: (parameterId: string, value: string) => void;
}

/** Every test of the sample, part by part. On a phone each part is a card. */
export function ResultRows({ report, results, last, onValueChange }: ResultRowsProps) {
  const panels = printedPanelsOf(report);
  const resultById = new Map(results.map((result) => [result.id, result]));

  return (
    <div onKeyDown={focusNextResult} className="max-sm:relative max-sm:mx-3 max-sm:-mt-10 max-sm:space-y-3 sm:px-7 sm:pb-6">
      {panels.flatMap((panel) =>
        panel.sections.map((section, position) => (
          <section key={section.id} className="max-sm:rounded-2xl max-sm:bg-card max-sm:px-4 max-sm:py-2 max-sm:shadow-raised">
            {panels.length > 1 && position === 0 && <p className="pt-3 text-muted-foreground sm:pt-6">{panel.name}</p>}
            <div className="flex items-baseline justify-between gap-3 py-2 sm:pt-5.5 sm:pb-2.5">
              <h2 className="text-lg leading-tight font-semibold tracking-tight">{section.name}</h2>
              {last && <span className="hidden text-sm whitespace-nowrap text-muted-foreground sm:block">Last, {formatDate(last.sampledAt)}</span>}
            </div>
            {section.parameters.map((parameter) => {
              const result = resultById.get(parameter.id);
              return (
                result && (
                  <ResultRow
                    key={parameter.id}
                    parameter={parameter}
                    result={result}
                    lastValue={last?.valueById[parameter.id]}
                    onChange={(value) => onValueChange(parameter.id, value)}
                  />
                )
              );
            })}
          </section>
        )),
      )}
    </div>
  );
}
