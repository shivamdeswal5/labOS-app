import { Check } from 'lucide-react';
import { ResultLine, ResultVerdict } from '@/components/shared/result-line';
import type { GroupedResults, ReadResult } from '@/lib/read-results';
import { cn } from '@/lib/utils';
import { SideSection } from '@/components/layout/side-section';

const describeRange = ({ formattedRange, unit }: ReadResult) => `${formattedRange} ${unit}`.trim();
/** A result in words, such as a blood smear, does not fit beside its name. */
const isLong = ({ value }: ReadResult) => value.length > 14;

/** Phone only: the results to read on a small screen, those that need attention first and with their line. */
export function ResultCards({ results: { critical, outside, normal, notChecked } }: { results: GroupedResults }) {
  const toWatch = [...critical, ...outside];

  return (
    <div className="space-y-3 sm:hidden">
      {toWatch.length > 0 && (
        <SideSection className="pt-3 pb-2">
          <h2 className="py-1 text-lg font-semibold">Needs attention</h2>
          {toWatch.map((result) => (
            <div
              key={result.id}
              className={cn('border-t border-border py-3.5', result.status === 'PANIC' && '-mx-2 rounded-xl border-0 bg-critical-wash px-2 inset-ring inset-ring-critical-line')}
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="leading-tight font-semibold">{result.name}</p>
                  <p className="text-sm text-muted-foreground">{describeRange(result)}</p>
                </div>
                {!isLong(result) && <p className="text-[26px] leading-none font-medium tracking-tight">{result.value}</p>}
              </div>
              {isLong(result) && <p className="mt-1.5 font-semibold">{result.value}</p>}
              <ResultLine result={result} className="mt-3.5 mb-1.5" />
              <ResultVerdict result={result} className="mt-1.5" />
            </div>
          ))}
        </SideSection>
      )}
      {normal.length > 0 && <ShortList title={normal.length === 1 ? '1 normal result' : `${normal.length} normal results`} results={normal} isNormal />}
      {notChecked.length > 0 && <ShortList title="Not checked against a range" results={notChecked} />}
    </div>
  );
}

function ShortList({ title, results, isNormal }: { title: string; results: ReadResult[]; isNormal?: boolean }) {
  return (
    <SideSection className="pt-3 pb-2">
      <h2 className="py-1 text-lg font-semibold">{title}</h2>
      {results.map((result) => (
        <div key={result.id} className="flex flex-wrap items-center gap-x-3 border-t border-border py-2.5">
          <span className="min-w-0 flex-1">
            <span className="block leading-tight font-medium">{result.name}</span>
            <span className="text-sm text-muted-foreground">{describeRange(result)}</span>
          </span>
          <strong className={cn('font-semibold', isLong(result) ? 'w-full' : 'text-lg')}>{result.value}</strong>
          {isNormal && <Check role="img" aria-label="Normal" className="size-4.5 text-primary" />}
        </div>
      ))}
    </SideSection>
  );
}
