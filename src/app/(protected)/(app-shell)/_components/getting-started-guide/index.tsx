'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Circle, X } from 'lucide-react';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useListMembers } from '@/features/labs/list-members/use-list-members';
import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import { cn } from '@/lib/utils';

const DISMISSED_KEY = 'labos_setup_guide_dismissed';
const subscribeToNothing = () => () => {};
const readDismissed = () => localStorage.getItem(DISMISSED_KEY) === 'true';

/** The owner's first steps. Goes away for good once every step is done, or when closed. */
export function GettingStartedGuide() {
  // Hidden until the browser says otherwise, so a closed guide never flashes while the page loads.
  const wasDismissed = useSyncExternalStore(subscribeToNothing, readDismissed, () => true);
  const [isDismissed, setIsDismissed] = useState(false);

  if (wasDismissed || isDismissed) return null;
  return (
    <SetupSteps
      onDismiss={() => {
        localStorage.setItem(DISMISSED_KEY, 'true');
        setIsDismissed(true);
      }}
    />
  );
}

function SetupSteps({ onDismiss }: { onDismiss: () => void }) {
  const { data: lab, error: labError } = useGetLab();
  const { data: members, error: membersError } = useListMembers();
  const { data: reports, error: reportsError } = useListReports();

  const errors = [labError, membersError, reportsError].filter((error) => error !== null);
  if (errors.length > 0) return <LoadErrors errors={errors} />;
  // A step is only "to do" once we know it is; guessing would tell a set-up lab to start over.
  if (!lab || !members || !reports) return null;

  const steps = [
    {
      title: 'Lab name and address',
      detail: 'They are printed on every report.',
      isDone: Boolean(lab.name && lab.address),
      href: '/settings?tab=profile',
      action: 'Edit lab details',
    },
    {
      title: 'Who signs reports',
      detail: 'Add a pathologist with their medical council registration number.',
      isDone: members.some(
        ({ role, councilRegistrationNumber }) => (role === 'OWNER' || role === 'PATHOLOGIST') && Boolean(councilRegistrationNumber),
      ),
      href: '/settings?tab=signatures',
      action: 'Add a signatory',
    },
    {
      title: 'First sample',
      detail: 'Enter a patient and choose their tests.',
      isDone: reports.length > 0,
      href: '/reports/new',
      action: 'Register a sample',
    },
  ];
  const doneCount = steps.filter(({ isDone }) => isDone).length;
  if (doneCount === steps.length) return null;

  return (
    <section className="rounded-xl border border-primary/20 bg-primary/[0.03] p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">Set up your lab</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {doneCount} of {steps.length} done
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onDismiss} aria-label="Close the setup guide" className="h-8 w-8 p-0">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {steps.map((step) => (
          <li key={step.title} className="p-3.5 rounded-lg border border-border bg-card flex flex-col justify-between gap-3">
            <div className="flex items-start gap-2">
              {step.isDone ? (
                <CheckCircle2 aria-label="Done" className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
              ) : (
                <Circle aria-label="To do" className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
              )}
              <div>
                <h3 className={cn('text-sm font-semibold', step.isDone && 'text-muted-foreground')}>{step.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{step.detail}</p>
              </div>
            </div>
            {!step.isDone && (
              <Button asChild size="sm" variant="outline" className="w-full h-8 text-xs gap-1">
                <Link href={step.href}>
                  {step.action}
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </Button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
