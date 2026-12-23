import type { PrintedOutsourcedTest } from '@/features/reports/reports.interface';
import { formatDateTime } from '@/lib/formatters';

interface OutsourcedResultsProps {
  tests: PrintedOutsourcedTest[];
}

/** Results from another laboratory are attributed to it: the signer of this report did not perform them. */
export function OutsourcedResults({ tests }: OutsourcedResultsProps) {
  return (
    <div className="print-avoid-break p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-xs space-y-2">
      <div className="flex justify-between gap-3 border-b border-zinc-200 pb-1.5">
        <span className="font-bold">Tests done by another laboratory</span>
        <span className="text-[10px] text-zinc-500">Not performed by this laboratory</span>
      </div>
      {tests.map((test) => (
        <div key={test.id} className="space-y-1">
          <div className="flex justify-between gap-3">
            <span className="font-semibold">{test.testName}</span>
            <span className="text-[11px] text-zinc-600 text-right">
              {test.referenceLabName}
              {test.receivedAt && `, received ${formatDateTime(test.receivedAt)}`}
            </span>
          </div>
          {test.resultSummary ? (
            <p className="p-2 bg-white rounded border border-zinc-200 text-[11px] leading-relaxed whitespace-pre-wrap">{test.resultSummary}</p>
          ) : (
            <p className="text-[11px] text-zinc-500 italic">Result pending</p>
          )}
        </div>
      ))}
    </div>
  );
}
