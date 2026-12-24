import { ReportLetterhead } from '@/components/shared/report-letterhead';
import type { ReportSoFarProps } from './report-so-far.interface';

/** Widths, in percent, of the grey lines that stand in for tests not chosen yet. */
const EMPTY_LINES = [70, 52, 64, 46, 58, 40];

/** The lab's own report as it looks so far, with the letterhead that is really printed. */
export function ReportSoFar({ lab, testNames = [], signer }: ReportSoFarProps) {
  const lines = EMPTY_LINES.map((width, index) => ({ width, testName: testNames[index] }));
  const moreCount = testNames.length - lines.length;

  return (
    <div
      role="img"
      aria-label="Your report so far"
      className="flex w-full max-w-115 flex-col gap-4.5 rounded-t-2xl bg-white px-4.5 pt-4.5 pb-8 text-sm wrap-anywhere text-foreground md:min-h-150 md:rounded-md md:p-8 md:shadow-[0_30px_60px_-30px_rgb(0_0_0/.6)]"
    >
      <ReportLetterhead
        lab={{ ...lab, name: lab?.name || 'Your lab’s name', address: lab?.address || 'Address', phoneNumbers: lab?.phoneNumbers?.some(Boolean) ? lab.phoneNumbers : ['number'] }}
      />
      <div className="hidden gap-6 md:flex">
        <span className="h-2 w-1/3 rounded bg-muted" />
        <span className="h-2 w-1/5 rounded bg-muted" />
      </div>
      <div className="hidden md:block">
        {lines.map(({ width, testName }) => (
          <div key={width} className="flex min-h-9 items-center justify-between gap-4 border-t border-line">
            {testName ? <span className="animate-fade-in font-semibold">{testName}</span> : <span className="h-2 rounded bg-muted" style={{ width: `${width}%` }} />}
            <span className={testName ? 'h-1.5 w-20 shrink-0 rounded bg-primary/25' : 'h-1.5 w-20 shrink-0 rounded bg-muted'} />
          </div>
        ))}
        {moreCount > 0 && <p className="border-t border-line pt-2 text-muted-foreground">and {moreCount} more</p>}
      </div>
      <div className="mt-auto hidden min-h-20 flex-col items-end justify-end text-right md:flex">
        {signer?.signatureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- image data chosen by the user, not a file to optimise
          <img src={signer.signatureUrl} alt="" className="mb-1.5 h-12 object-contain" />
        ) : (
          <span className="mb-2.5 h-2 w-32 rounded bg-muted" />
        )}
        <p className="font-semibold">{signer?.fullName || 'Who signs'}</p>
        <p className="text-muted-foreground">{signer?.qualification}</p>
      </div>
    </div>
  );
}
