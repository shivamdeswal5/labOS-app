import { BLOOD, FULL, PLASMA, SERUM, TUBES } from './tube-rack.constants';

const TUBE = { width: 62, top: 64, height: 292, gap: 100, left: 49 };
const LABEL_LINES = [3, 1, 2, 1, 4, 1, 2, 3, 1, 2];

/** Our own picture: a rack of sample tubes. `share` (0 to 1) of them are full. Decoration only, so screen readers skip it. */
export function TubeRack({ share }: { share: number }) {
  return (
    <div aria-hidden="true" className="-mx-2 mt-4 h-28 overflow-hidden md:mx-0 md:mt-0 md:h-auto md:overflow-visible">
      <svg viewBox="0 0 760 420" className="block w-full">
        <defs>
          {Object.entries({ blood: BLOOD, serum: SERUM, plasma: PLASMA }).map(([name, [light, dark]]) => (
            <linearGradient key={name} id={`tube-${name}`} x1="0" x2="1">
              <stop offset="0" stopColor={dark} />
              <stop offset=".35" stopColor={light} />
              <stop offset="1" stopColor={dark} />
            </linearGradient>
          ))}
          <linearGradient id="tube-glass" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".3" />
            <stop offset=".25" stopColor="#fff" stopOpacity=".07" />
            <stop offset=".8" stopColor="#fff" stopOpacity=".05" />
            <stop offset="1" stopColor="#fff" stopOpacity=".24" />
          </linearGradient>
          <linearGradient id="tube-cap-shade" x1="0" x2="1">
            <stop offset="0" stopColor="#000" stopOpacity=".28" />
            <stop offset=".3" stopColor="#fff" stopOpacity=".28" />
            <stop offset=".6" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".3" />
          </linearGradient>
          <linearGradient id="tube-rack-front" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#1f7380" />
            <stop offset="1" stopColor="#0d4d58" />
          </linearGradient>
          <clipPath id="tube-body">
            <path d={`M0 0h${TUBE.width}v${TUBE.height - 31}a31 31 0 0 1-${TUBE.width} 0z`} />
          </clipPath>
        </defs>

        {TUBES.map(({ cap, liquid, level }, index) => {
          const filled = (index + 1) / TUBES.length <= share + 0.001 ? FULL : level;
          return (
            <g key={index} transform={`translate(${TUBE.left + index * TUBE.gap} 0)`}>
              <g transform={`translate(0 ${TUBE.top})`}>
                <g clipPath="url(#tube-body)">
                  <g className="transition-transform duration-700 ease-settle" style={{ transform: `translateY(${(1 - filled) * TUBE.height}px)` }}>
                    <rect width={TUBE.width} height={TUBE.height} fill={`url(#tube-${liquid})`} />
                    <ellipse cx={TUBE.width / 2} cy="1" rx={TUBE.width / 2} ry="5" fill="#fff" opacity=".28" />
                  </g>
                  {liquid === 'serum' && (
                    <>
                      <rect y={TUBE.height - 74} width={TUBE.width} height="74" fill="url(#tube-blood)" />
                      <rect y={TUBE.height - 82} width={TUBE.width} height="10" fill="#e9e3d2" opacity=".85" />
                    </>
                  )}
                  <rect width={TUBE.width} height={TUBE.height} fill="url(#tube-glass)" />
                </g>
                <path
                  d={`M0 0v${TUBE.height - 31}a31 31 0 0 0 ${TUBE.width} 0V0`}
                  fill="none"
                  stroke="#fff"
                  strokeOpacity=".32"
                  strokeWidth="1.5"
                />
                <rect y="62" width={TUBE.width} height="92" fill="#f8fafa" />
                {LABEL_LINES.map((thickness, line) => (
                  <rect key={line} x="13" y={74 + line * 6} width="36" height={thickness} fill="#0c2329" />
                ))}
                <rect x="9" y="8" width="5" height={TUBE.height - 50} rx="2.5" fill="#fff" opacity=".3" />
              </g>
              <rect x="-5" y="4" width={TUBE.width + 10} height="66" rx="10" fill={cap} />
              <rect x="-5" y="4" width={TUBE.width + 10} height="66" rx="10" fill="url(#tube-cap-shade)" />
              <rect x="-5" y="56" width={TUBE.width + 10} height="14" rx="5" fill="#000" opacity=".14" />
            </g>
          );
        })}

        <rect y="264" width="760" height="30" rx="9" fill="url(#tube-rack-front)" />
        <rect y="264" width="760" height="2" rx="1" fill="#fff" opacity=".3" />
        <path d="M0 384q0-12 12-12h736q12 0 12 12v36H0z" fill="url(#tube-rack-front)" />
        <rect x="8" y="372" width="744" height="2" rx="1" fill="#fff" opacity=".3" />
      </svg>
    </div>
  );
}
