interface BlankPaperAreaProps {
  edge: 'top' | 'bottom';
  heightMm: number;
  isVisibleOnScreen: boolean;
}

/** Keeps the pre-printed part of the paper empty: exact in print, a dashed box on screen. */
export function BlankPaperArea({ edge, heightMm, isVisibleOnScreen }: BlankPaperAreaProps) {
  const height = `${heightMm}mm`;
  return (
    <>
      <div
        aria-hidden="true"
        className="hidden print:block w-full shrink-0"
        // Cancels the sheet's gap (1.25rem), so the empty height on paper is exactly the millimetres that were set.
        style={edge === 'top' ? { height, marginBottom: '-1.25rem' } : { height, marginTop: '-1.25rem' }}
      />
      {isVisibleOnScreen && (
        <div
          className="w-full shrink-0 border-2 border-dashed border-teal-500/40 bg-teal-50/30 rounded-lg flex items-center justify-center px-2 text-xs text-teal-800 print:hidden"
          style={{ height }}
        >
          {edge === 'top' ? 'Your printed letterhead' : 'Your printed footer'}: {heightMm} mm left empty
        </div>
      )}
    </>
  );
}
