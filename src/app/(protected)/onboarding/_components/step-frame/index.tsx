'use client';

import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/auth/sign-out/use-sign-out';
import { cn } from '@/lib/utils';
import { ReportSoFar } from '../report-so-far';
import type { ReportSoFarProps } from '../report-so-far/report-so-far.interface';

const STEP_COUNT = 3;

interface StepFrameProps {
  title: string;
  description: string;
  /** Counted from 1. The last screen, after the steps, has none. */
  step?: number;
  onBack?: () => void;
  report: ReportSoFarProps;
  children: ReactNode;
  /** The buttons at the bottom. */
  actions: ReactNode;
}

/** The look every step of the setup shares: the form, and the report it builds. On a phone only the letterhead shows, on top. */
export function StepFrame({ title, description, step, onBack, report, children, actions }: StepFrameProps) {
  const signOut = useSignOut();

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1">
      <div className="bg-deep px-4 pt-6 text-deep-foreground md:order-last md:bg-[radial-gradient(ellipse_at_50%_45%,#14616c_0%,transparent_65%)] md:p-10">
        <div className="flex flex-col items-center justify-center gap-5.5 md:sticky md:top-10 md:h-[calc(100dvh-5rem)]">
          <ReportSoFar {...report} />
          <p className="hidden text-deep-muted md:block">{step ? 'Your report, as you build it' : 'This is what your patients get'}</p>
        </div>
      </div>

      <main className="relative -mt-4 rounded-t-3xl bg-card px-5 pt-4 pb-10 md:mt-0 md:rounded-none md:px-10 md:pt-8">
        <div className="mx-auto max-w-130">
          <div className="flex min-h-13 items-center justify-between gap-4">
            {onBack ? (
              <Button type="button" variant="outline" onClick={onBack} className="pl-3">
                <ChevronLeft className="size-5" />
                Back
              </Button>
            ) : (
              <p className="text-xl font-semibold">Pathiq</p>
            )}
            <Button type="button" variant="ghost" onClick={() => signOut.mutate()} disabled={signOut.isPending} className="-mr-3 text-muted-foreground">
              {signOut.isPending ? 'Signing out…' : 'Sign out'}
            </Button>
          </div>
          {signOut.error && (
            <p role="alert" className="text-destructive">
              You are still signed in: {signOut.error.message}
            </p>
          )}

          {step && (
            <div className="mt-3">
              <div aria-hidden="true" className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: STEP_COUNT }, (_, index) => (
                  <span key={index} className={cn('h-1.5 rounded-full', index < step ? 'bg-primary' : 'bg-muted')} />
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Step {step} of {STEP_COUNT}
              </p>
            </div>
          )}

          <h1 className="mt-6 text-[34px] leading-[1.08] font-medium tracking-tight wrap-anywhere md:text-[42px]">{title}</h1>
          <p className="mt-2.5 text-base text-muted-foreground">{description}</p>
          <div className="mt-7 space-y-5">{children}</div>
          <div className="mt-7 flex flex-wrap gap-3">{actions}</div>
        </div>
      </main>
    </div>
  );
}
