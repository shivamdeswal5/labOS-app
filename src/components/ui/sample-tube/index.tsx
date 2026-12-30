import { useId } from 'react';
import { cn } from '@/lib/utils';
import { CAP_COLORS, UNKNOWN_CAP_COLOR } from './sample-tube.constants';

interface SampleTubeProps {
  /** The lab's own words: "2.0 mL EDTA whole blood (purple top)". */
  specimen: string;
  /** How full it is, 0 to 1. Empty means nothing taken, or nothing entered yet. */
  level?: number;
  className?: string;
}

/** The inside of each drawing, from its floor up. */
const INSIDE = { tube: { floor: 42.5, height: 21.5 }, cup: { floor: 42.5, height: 16.5 } };

/** A small drawing of the tube or container to take or look for. */
export function SampleTube({ specimen, level = 1, className }: SampleTubeProps) {
  const clipId = useId();
  const isCup = /container|cup/i.test(specimen);
  const { floor, height } = INSIDE[isCup ? 'cup' : 'tube'];
  const filled = height * Math.min(1, Math.max(0, level));
  const capName = specimen.match(/\((\w+)[^)]*\btop\)/i)?.[1].toLowerCase();

  return (
    <svg viewBox="0 0 30 44" aria-hidden="true" className={cn('h-11 w-auto shrink-0', className)}>
      <clipPath id={clipId}>
        <path d={isCup ? 'M4.500 14h21l-2 26a2.500 2.500 0 0 1-2.500 2.500H9a2.500 2.500 0 0 1-2.500-2.500z' : 'M8.500 11h13v25a6.500 6.500 0 0 1-13 0z'} />
      </clipPath>
      <path d={isCup ? 'M4 14h22l-2 26a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z' : 'M8 11h14v25a7 7 0 0 1-14 0z'} fill="#e3ecee" stroke="#c3d2d5" />
      <g clipPath={`url(#${clipId})`}>
        <rect
          x="4"
          width="22"
          height="32"
          fill={isCup ? '#e5b437' : '#8e2a35'}
          className="transition-transform duration-300"
          style={{ transform: `translateY(${floor - filled}px)` }}
        />
      </g>
      {isCup ? (
        <rect x="2" y="6" width="26" height="9" rx="3" fill={UNKNOWN_CAP_COLOR} />
      ) : (
        <>
          <rect x="10.500" y="14" width="2" height="22" rx="1" fill="#fff" opacity=".55" />
          <rect x="6" y="1" width="18" height="13" rx="3.500" fill={(capName && CAP_COLORS[capName]) || UNKNOWN_CAP_COLOR} />
          <rect x="6" y="11" width="18" height="3" rx="1.500" fill="#000" opacity=".14" />
        </>
      )}
    </svg>
  );
}
