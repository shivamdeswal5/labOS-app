import { Check } from 'lucide-react';
import { ResultLine, ResultVerdict } from '@/components/shared/result-line';
import type { PanelParameter } from '@/features/reports/reports.interface';
import type { ReadResult } from '@/lib/read-results';
import { parseResultNumber } from '@/lib/result-number';
import { cn } from '@/lib/utils';
import { RESULT_FIELD_ATTRIBUTE, resultFieldId } from '../../../../result-field';
import { ResultInput } from '../result-input';
import { isWide } from '../result-input/result-input.formatter';

interface ResultRowProps {
  parameter: PanelParameter;
  result: ReadResult;
  /** What this test gave on the last visit. */
  lastValue?: string;
  onChange: (value: string) => void;
}

/** One test: its box, and beside it at once whether the value is normal, how far off it is, and what it was before. */
export function ResultRow({ parameter, result, lastValue, onChange }: ResultRowProps) {
  const { status, isOutOfRange, formattedRange, unit, value } = result;
  const isCritical = status === 'PANIC';
  const isWideInput = isWide(parameter);
  const reason = notCheckedReason(parameter, result);
  const hasVerdict = isOutOfRange || status === 'NORMAL' || reason !== null;

  return (
    <div
      id={resultFieldId(parameter.id)}
      {...{ [RESULT_FIELD_ATTRIBUTE]: '' }}
      className={cn(
        'grid scroll-mt-60 scroll-mb-28 grid-cols-[minmax(0,1fr)_6.75rem] items-center gap-x-3 border-t border-border/60 py-2.5 sm:grid-cols-[minmax(0,1.3fr)_7rem_8.5rem_minmax(0,1fr)_4rem] sm:gap-x-5',
        isCritical && '-mx-2 rounded-xl border-0 bg-critical-wash px-2 inset-ring inset-ring-critical-line sm:-mx-4 sm:px-4',
      )}
    >
      <div className={cn('min-w-0', isWideInput && 'max-sm:col-span-2 max-sm:mb-2')}>
        <p className="leading-tight font-semibold wrap-anywhere">
          {parameter.name}
          {status === 'NORMAL' && <Check aria-hidden className="ml-1.5 inline size-4.5 text-primary sm:hidden" />}
        </p>
        <p className="text-sm text-muted-foreground">
          {[formattedRange, unit].filter(Boolean).join(' ')}
          {lastValue && <span className="sm:hidden">, last {lastValue}</span>}
        </p>
      </div>

      <div className={cn('min-w-0', isWideInput && 'col-span-2 sm:col-span-3')}>
        <ResultInput parameter={parameter} value={value} tone={isCritical ? 'critical' : isOutOfRange ? 'outside' : undefined} onChange={onChange} />
        {isWideInput && isOutOfRange && <ResultVerdict result={result} className="mt-1.5" />}
      </div>

      {!isWideInput && (
        <>
          {/* On a phone a normal result needs no words: the tick beside the name says it. */}
          <div role="status" className={cn('max-sm:order-last max-sm:col-span-2', !(isOutOfRange || reason) && 'max-sm:sr-only')}>
            {hasVerdict && <ResultVerdict result={result} className="max-sm:mt-1 sm:flex-col sm:gap-0" />}
            {reason && <p className="text-sm text-caution">{reason}</p>}
          </div>
          <div className={cn('max-sm:col-span-2 max-sm:mt-3 max-sm:mb-1', !isOutOfRange && 'max-sm:hidden')}>
            <ResultLine result={result} />
          </div>
        </>
      )}
      <p className="hidden text-right text-sm whitespace-nowrap text-muted-foreground sm:block">{lastValue && `was ${lastValue}`}</p>
    </div>
  );
}

/** Only for a test that has a range of numbers: words such as "clear" need no reason. */
function notCheckedReason({ normalRange }: PanelParameter, { status, value }: ReadResult): string | null {
  if (status !== 'NOT_CHECKED' || !normalRange || normalRange.type === 'text') return null;
  return parseResultNumber(value) === null ? 'Not a plain number, so not compared' : 'No normal range for this age or sex';
}
