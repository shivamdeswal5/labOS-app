import type { TrendSeries } from '../../result-trend.formatter';

const WIDTH = 360;
const HEIGHT = 110;
const SIDE = 30;
const TOP = 20;
const BOTTOM = 100;

/** The line itself. The exact values are listed below it, so the drawing is hidden from screen readers. */
export function TrendLine({ series }: { series: TrendSeries }) {
  const { points, min, max } = series;
  const values = points.map((point) => point.value);
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  const padding = Math.max((highest - lowest) * 0.3, Math.abs(highest) * 0.08, 0.1);
  const bottomValue = lowest >= 0 ? Math.max(0, lowest - padding) : lowest - padding;
  const topValue = highest + padding;

  const toX = (index: number) =>
    points.length === 1 ? WIDTH / 2 : SIDE + (index / (points.length - 1)) * (WIDTH - 2 * SIDE);
  const toY = (value: number) => BOTTOM - ((value - bottomValue) / (topValue - bottomValue)) * (BOTTOM - TOP);
  const visibleLimits = [min, max].filter(
    (limit): limit is number => limit !== undefined && limit >= bottomValue && limit <= topValue,
  );

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-32">
      {visibleLimits.map((limit) => (
        <line
          key={limit}
          x1={SIDE}
          x2={WIDTH - SIDE}
          y1={toY(limit)}
          y2={toY(limit)}
          strokeDasharray="3 3"
          className="stroke-muted-foreground/50"
        />
      ))}
      <polyline
        fill="none"
        points={points.map((point, index) => `${toX(index)},${toY(point.value)}`).join(' ')}
        strokeWidth="2"
        className="stroke-primary"
      />
      {points.map((point, index) => (
        <g key={point.reportNumber}>
          <circle
            cx={toX(index)}
            cy={toY(point.value)}
            r="4"
            strokeWidth="2"
            className={point.isOutOfRange ? 'fill-red-600 stroke-background' : 'fill-primary stroke-background'}
          />
          {/* With many visits the numbers would overlap; the list below has them all. */}
          {(points.length <= 6 || index === points.length - 1) && (
            <text x={toX(index)} y={toY(point.value) - 8} textAnchor="middle" className="fill-foreground font-mono text-[10px] font-bold">
              {point.value}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
