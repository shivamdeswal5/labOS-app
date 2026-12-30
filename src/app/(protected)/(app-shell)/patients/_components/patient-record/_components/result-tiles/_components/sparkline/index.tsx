import { latestOf, type TrendSeries } from '../../../../patient-record.formatter';

const WIDTH = 72;
const HEIGHT = 28;
const EDGE = 4;

/** Only the shape of the change. The numbers stand beside it. */
export function Sparkline({ series }: { series: TrendSeries }) {
  const values = series.points.map(({ value }) => value);
  const lowest = Math.min(...values);
  const span = Math.max(...values) - lowest;
  const toX = (index: number) => (values.length === 1 ? WIDTH / 2 : EDGE + (index / (values.length - 1)) * (WIDTH - 2 * EDGE));
  const toY = (value: number) => (span === 0 ? HEIGHT / 2 : HEIGHT - EDGE - ((value - lowest) / span) * (HEIGHT - 2 * EDGE));
  const last = values.length - 1;

  return (
    <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-7 w-18">
      <polyline points={values.map((value, index) => `${toX(index)},${toY(value)}`).join(' ')} fill="none" strokeWidth="1.5" className="stroke-input" />
      <circle cx={toX(last)} cy={toY(values[last])} r="3.5" className={latestOf(series).isOutOfRange ? 'fill-[#e5a02c]' : 'fill-primary'} />
    </svg>
  );
}
