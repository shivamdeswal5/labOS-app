import type { ReadResult } from '@/lib/read-results';
import { cn } from '@/lib/utils';

const toneOf = ({ status, isOutOfRange }: Pick<ReadResult, 'status' | 'isOutOfRange'>) =>
  status === 'PANIC' ? 'bg-[#c62f26]' : isOutOfRange ? 'bg-[#e5a02c]' : 'bg-primary';

/** A dot on a line; the shaded part is the normal range. The words beside it say the same, so it is hidden from screen readers. */
export function ResultLine({ result, className }: { result: Pick<ReadResult, 'scale' | 'status' | 'isOutOfRange'>; className?: string }) {
  if (!result.scale) return null;
  const { position, bandStart, bandEnd } = result.scale;
  const tone = toneOf(result);
  const nearestEdge = position < bandStart ? bandStart : position > bandEnd ? bandEnd : position;

  return (
    <span aria-hidden className={cn('relative block h-4 w-full', className)}>
      <span className="absolute inset-x-0 top-[7px] h-0.5 rounded-full bg-[#dfe7e8]" />
      <span className="absolute top-[3px] h-2.5 rounded-full bg-[#cfe6e6]" style={{ left: `${bandStart}%`, width: `${bandEnd - bandStart}%` }} />
      <span
        className={cn('absolute top-1.5 h-1 rounded-full', tone)}
        style={{ left: `${Math.min(position, nearestEdge)}%`, width: `${Math.abs(position - nearestEdge)}%` }}
      />
      <span className={cn('absolute top-0.5 size-3 -translate-x-1/2 rounded-full ring-3 ring-card', tone)} style={{ left: `${position}%` }} />
    </span>
  );
}

/** "Critical low" with "5.6 below normal". */
export function ResultVerdict({ result: { status, isOutOfRange, badgeLabel, scale }, className }: { result: ReadResult; className?: string }) {
  return (
    <span className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      <span className={cn('whitespace-nowrap', status === 'PANIC' ? 'font-semibold text-destructive' : isOutOfRange ? 'font-semibold text-caution' : 'text-muted-foreground')}>
        {badgeLabel}
      </span>
      {scale?.gap && <span className="text-sm whitespace-nowrap text-muted-foreground">{scale.gap}</span>}
    </span>
  );
}
