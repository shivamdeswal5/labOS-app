import { CAP_COLORS, UNKNOWN_CAP_COLOR } from './sample-tube.constants';

/** A small drawing of what to take, from the lab's own words: "2.0 mL EDTA whole blood (purple top)". */
export function SampleTube({ specimen }: { specimen: string }) {
  if (/container|cup/i.test(specimen)) {
    return (
      <svg viewBox="0 0 30 44" aria-hidden="true" className="h-11 w-7.5 shrink-0">
        <path d="M4 14h22l-2 26a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#e3ecee" stroke="#c3d2d5" />
        <path d="M5.2 26h19.600l-1.100 13.500a2 2 0 0 1-2 1.800H8.300a2 2 0 0 1-2-1.800z" fill="#e5b437" />
        <rect x="2" y="6" width="26" height="9" rx="3" fill={UNKNOWN_CAP_COLOR} />
      </svg>
    );
  }
  const capName = specimen.match(/\((\w+)[^)]*\btop\)/i)?.[1].toLowerCase();
  return (
    <svg viewBox="0 0 30 44" aria-hidden="true" className="h-11 w-7.5 shrink-0">
      <path d="M8 11h14v25a7 7 0 0 1-14 0z" fill="#e3ecee" stroke="#c3d2d5" />
      <path d="M8.500 21h13v15a6.500 6.500 0 0 1-13 0z" fill="#8e2a35" />
      <rect x="10.500" y="14" width="2" height="22" rx="1" fill="#fff" opacity=".55" />
      <rect x="6" y="1" width="18" height="13" rx="3.500" fill={(capName && CAP_COLORS[capName]) || UNKNOWN_CAP_COLOR} />
      <rect x="6" y="11" width="18" height="3" rx="1.500" fill="#000" opacity=".14" />
    </svg>
  );
}
