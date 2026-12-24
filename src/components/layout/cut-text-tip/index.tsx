'use client';

import { useEffect, useState, type CSSProperties } from 'react';

const TIP_WIDTH = 320;
const TIP_SPACE = 70;
const GAP = 6;

const isCut = (element: Element) => element.scrollWidth > element.clientWidth + 1;

/** The cut texts someone points at, or all in the row or button that has the keyboard focus. */
function findCutTexts(target: EventTarget | null, isFocus: boolean): Element[] {
  if (!(target instanceof Element)) return [];
  const own = target.closest('[data-cut-text]');
  const candidates = own ? [own] : isFocus ? [...target.querySelectorAll('[data-cut-text]')] : [];
  return candidates.filter(isCut);
}

function placeNear({ left, top, bottom }: DOMRect): CSSProperties {
  const side = Math.max(GAP, Math.min(left, window.innerWidth - TIP_WIDTH - GAP));
  return bottom + TIP_SPACE > window.innerHeight ? { left: side, bottom: window.innerHeight - top + GAP } : { left: side, top: bottom + GAP };
}

/** One tip for the whole app: shows the full text of a `CutText`, only when it is really cut. */
export function CutTextTip() {
  const [tip, setTip] = useState<{ text: string; style: CSSProperties } | null>(null);

  useEffect(() => {
    const showTip = (event: Event) => {
      const cutTexts = findCutTexts(event.target, event.type === 'focusin');
      setTip(
        cutTexts.length > 0
          ? { text: cutTexts.map(({ textContent }) => textContent).join(', '), style: placeNear(cutTexts[0].getBoundingClientRect()) }
          : null,
      );
    };
    const hideTip = () => setTip(null);

    document.addEventListener('mouseover', showTip);
    document.addEventListener('focusin', showTip);
    document.addEventListener('scroll', hideTip, true);
    document.addEventListener('click', hideTip, true);
    return () => {
      document.removeEventListener('mouseover', showTip);
      document.removeEventListener('focusin', showTip);
      document.removeEventListener('scroll', hideTip, true);
      document.removeEventListener('click', hideTip, true);
    };
  }, []);

  if (!tip) return null;
  return (
    <div role="tooltip" style={tip.style} className="pointer-events-none fixed z-50 max-w-80 rounded-md bg-foreground px-3 py-2 text-sm text-white print:hidden">
      {tip.text}
    </div>
  );
}
