import type { ReadResult } from '@/lib/read-results';
import { describeUsual, unitAfter } from '../../shared-report-page.formatter';
import { TEXTS, type PatientLanguage } from '../../shared-report-page.texts';

interface FoldedResultsProps {
  title: string;
  results: ReadResult[];
  language: PatientLanguage;
}

/** Results that need no attention: their number, and the list when it is opened. */
export function FoldedResults({ title, results, language }: FoldedResultsProps) {
  const texts = TEXTS[language];
  return (
    <details className="group rounded-2xl bg-card px-5 py-2 shadow-sheet">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <h2 className="text-xl font-semibold">{title}</h2>
        <span className="font-semibold text-primary group-open:hidden">{texts.show}</span>
        <span className="hidden font-semibold text-primary group-open:inline">{texts.hide}</span>
      </summary>
      <ul>
        {results.map((result) => (
          <li key={result.id} className="border-t border-line py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="min-w-0 font-semibold wrap-anywhere">{result.name}</span>
              <span className="wrap-anywhere">
                {result.value} {unitAfter(result.value, result.unit)}
              </span>
            </div>
            <p className="text-muted-foreground">{describeUsual(result, language)}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
