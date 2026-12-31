import { ResultLine } from '@/components/shared/result-line';
import type { ReadResult } from '@/lib/read-results';
import { cn } from '@/lib/utils';
import { describeUsual, unitAfter } from '../../shared-report-page.formatter';
import { TEXTS, type PatientLanguage } from '../../shared-report-page.texts';

/** What to talk to the doctor about: each result with its place beside the normal range. */
export function OutsideResults({ results, language }: { results: ReadResult[]; language: PatientLanguage }) {
  const texts = TEXTS[language];
  return (
    <section className="rounded-2xl bg-card px-5 py-2 shadow-sheet">
      <h2 className="pt-3 pb-1 text-xl font-semibold">{texts.outside}</h2>
      <ul>
        {results.map((result) => (
          <li key={result.id} className="border-t border-line py-4.5 first:border-0">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="min-w-0 text-[17px] font-semibold wrap-anywhere">{result.name}</h3>
              <span
                className={cn(
                  'shrink-0 rounded-full px-3 py-1 text-sm font-semibold',
                  result.status === 'PANIC' ? 'bg-destructive text-white' : 'bg-caution-wash text-caution',
                )}
              >
                {texts.words[result.badgeLabel]}
              </span>
            </div>
            <p className="mt-1">
              <span className="text-2xl font-semibold tracking-tight wrap-anywhere">{result.value}</span> <span className="text-muted-foreground">{unitAfter(result.value, result.unit)}</span>
            </p>
            <ResultLine result={result} className="mt-3" />
            <p className="mt-2 text-muted-foreground">{describeUsual(result, language)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
