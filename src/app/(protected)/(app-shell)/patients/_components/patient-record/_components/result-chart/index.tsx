import { formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { formatNumber, type TrendSeries } from '../../patient-record.formatter';

/** With more results the numbers would lie over each other; then only the first and the last are written. */
const MOST_LABELS = 4;

interface ResultChartProps {
  series: TrendSeries;
  /** On the white sheet instead of the deep top. */
  isOnWhite?: boolean;
}

/** The line over the visits, with the normal range as a band behind it. */
export function ResultChart({ series: { name, unit, min, max, points }, isOnWhite }: ResultChartProps) {
  const marks = [...points.map(({ value }) => value), ...[min, max].filter((limit) => limit !== undefined)];
  const lowest = Math.min(...marks);
  const highest = Math.max(...marks);
  const padding = (highest - lowest || Math.abs(highest) || 1) * 0.08;
  const toY = (value: number) => 100 - ((value - lowest + padding) / (highest - lowest + 2 * padding)) * 100;
  const toX = (index: number) => (points.length === 1 ? 50 : (index / (points.length - 1)) * 100);

  const bandTop = max === undefined ? 0 : toY(max);
  const bandBottom = min === undefined ? 100 : toY(min);
  const hasBand = min !== undefined || max !== undefined;
  const isLabelled = (index: number) => points.length <= MOST_LABELS || index === 0 || index === points.length - 1;

  return (
    <div
      role="img"
      aria-label={`${name}: ${points.map(({ value, measuredAt }) => `${formatNumber(value)} ${unit} on ${formatDate(measuredAt)}`).join(', ')}`}
      className="relative mx-9 mt-5 mb-9 h-33 sm:h-52"
    >
      {hasBand && (
        <span className={cn('absolute -inset-x-9 rounded-lg', isOnWhite ? 'bg-chosen' : 'bg-mint/13')} style={{ top: `${bandTop}%`, height: `${bandBottom - bandTop}%` }} />
      )}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <polyline
          points={points.map(({ value }, index) => `${toX(index)},${toY(value)}`).join(' ')}
          fill="none"
          vectorEffect="non-scaling-stroke"
          className={cn('stroke-2', isOnWhite ? 'stroke-primary' : 'stroke-mint')}
        />
      </svg>
      {points.map(({ reportId, value, measuredAt, isOutOfRange }, index) => (
        <span key={reportId}>
          <span className="absolute -translate-1/2" style={{ left: `${toX(index)}%`, top: `${toY(value)}%` }}>
            <span className={cn('block size-3.5 rounded-full border-3', isOnWhite ? 'border-card' : 'border-deep', isOutOfRange ? (isOnWhite ? 'bg-[#e5a02c]' : 'bg-amber') : isOnWhite ? 'bg-primary' : 'bg-mint')} />
            {isLabelled(index) && (
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-1 font-semibold whitespace-nowrap">{formatNumber(value)}</span>
            )}
          </span>
          {isLabelled(index) && (
            <span className={cn('absolute top-full -translate-x-1/2 pt-3 text-sm whitespace-nowrap', isOnWhite ? 'text-muted-foreground' : 'text-deep-muted')} style={{ left: `${toX(index)}%` }}>
              {formatDate(measuredAt)}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
