import type { MasterParameter } from '@/features/panels/panels.interface';
import { cn } from '@/lib/utils';
import { describeCriticalLimits, describeRanges } from '../../../../tests.formatter';

interface ResultRowProps {
  result: MasterParameter;
  /** Missing for people who may only look. */
  onOpen?: () => void;
}

const ROW_CLASS = '-mx-3.5 grid min-h-15 w-[calc(100%+28px)] gap-x-6 gap-y-1 rounded-[14px] p-3.5 text-left md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_minmax(0,1.1fr)]';

export function ResultRow({ result, onOpen }: ResultRowProps) {
  const { name, unit, options, normalRange } = result;
  const content = (
    <>
      <span className="min-w-0">
        <strong className="block text-base font-semibold wrap-anywhere">{name}</strong>
        <span className="block text-sm text-muted-foreground">{unit ?? options?.join(', ')}</span>
      </span>
      <span>
        {describeRanges(normalRange).map(({ text, who }) => (
          <span key={`${who} ${text}`} className="block">
            {text} {who && <span className="text-muted-foreground">{who}</span>}
          </span>
        ))}
      </span>
      <span className="text-destructive">
        {describeCriticalLimits(normalRange).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
    </>
  );
  if (!onOpen) return <div className={ROW_CLASS}>{content}</div>;
  return (
    <button type="button" onClick={onOpen} className={cn(ROW_CLASS, 'hover:bg-accent')}>
      {content}
    </button>
  );
}
