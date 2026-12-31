import Link from 'next/link';
import { ChevronLeft, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STEPS } from '../../use-phone-steps';

interface StepHeaderProps {
  step: number;
  patientName: string;
  /** Where the cross on the first step leads. */
  leaveTo: { label: string; href: string };
}

const ICON_CLASSES = 'flex size-12 shrink-0 items-center justify-center text-deep-muted';

/** Phone only: where the person is in the three steps, in place of the menu. The first line stays in sight. */
export function StepHeader({ step, patientName, leaveTo }: StepHeaderProps) {
  return (
    <>
      <div data-record-open className="sticky top-0 z-20 -mx-4 -mt-4 mb-0 flex h-14 items-center gap-1 bg-deep pr-5 pl-1 text-deep-foreground sm:hidden">
        {step === 1 ? (
          <Link href={leaveTo.href} aria-label={`Leave, back to ${leaveTo.label}`} className={ICON_CLASSES}>
            <X className="size-5.5" />
          </Link>
        ) : (
          <button type="button" aria-label="Back one step" onClick={() => window.history.back()} className={ICON_CLASSES}>
            <ChevronLeft className="size-6" />
          </button>
        )}
        <p className="min-w-0 flex-1 truncate">{step === 1 ? 'New sample' : patientName}</p>
        <p className="text-sm text-deep-muted">
          {step} of {STEPS.length}
        </p>
      </div>
      <div className="-mx-4 bg-deep px-5 pb-5 text-deep-foreground sm:hidden">
        <h1 className="text-3xl font-medium tracking-tight">{STEPS[step - 1].title}</h1>
        <div aria-hidden className="mt-3.5 flex gap-1.5">
          {STEPS.map(({ title }, index) => (
            <span key={title} className={cn('h-1 flex-1 rounded-full', index < step ? 'bg-mint' : 'bg-white/20')} />
          ))}
        </div>
      </div>
    </>
  );
}
