'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { CircleCheck, Circle, X } from 'lucide-react';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useListMembers } from '@/features/labs/list-members/use-list-members';
import { cn } from '@/lib/utils';

const DISMISSED_KEY = 'labos_setup_guide_dismissed';
const subscribeToNothing = () => () => {};
const readDismissed = () => localStorage.getItem(DISMISSED_KEY) === 'true';

interface GettingStartedGuideProps {
  hasReports: boolean;
}

/** The owner's first steps. Goes away for good once every step is done, or when closed. */
export function GettingStartedGuide({ hasReports }: GettingStartedGuideProps) {
  // Hidden until the browser says otherwise, so a closed guide never flashes while the page loads.
  const wasDismissed = useSyncExternalStore(subscribeToNothing, readDismissed, () => true);
  const [isDismissed, setIsDismissed] = useState(false);

  if (wasDismissed || isDismissed) return null;
  return (
    <SetupSteps
      hasReports={hasReports}
      onDismiss={() => {
        localStorage.setItem(DISMISSED_KEY, 'true');
        setIsDismissed(true);
      }}
    />
  );
}

function SetupSteps({ hasReports, onDismiss }: GettingStartedGuideProps & { onDismiss: () => void }) {
  const { data: lab, error: labError } = useGetLab();
  const { data: members, error: membersError } = useListMembers();

  if (labError ?? membersError) return <LoadErrors errors={[labError, membersError]} />;
  // A step is only "to do" once we know it is; guessing would tell a set-up lab to start over.
  if (!lab || !members) return null;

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
      isDone: hasReports,
      href: '/reports/new',
      action: 'Register a sample',
    },
  ];
  const doneCount = steps.filter(({ isDone }) => isDone).length;
  if (doneCount === steps.length) return null;

  return (
    <section className="m-3 rounded-2xl bg-chosen/60 p-4 sm:m-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Set up your lab</h2>
          <p className="text-sm text-muted-foreground">
            {doneCount} of {steps.length} done
          </p>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onDismiss} aria-label="Close the setup guide">
          <X className="size-5" />
        </Button>
      </div>

      <ol className="mt-3 grid gap-3 md:grid-cols-3">
        {steps.map((step) => (
          <li key={step.title} className="flex flex-col justify-between gap-3 rounded-xl bg-card p-4">
            <div className="flex items-start gap-2.5">
              {step.isDone ? (
                <CircleCheck aria-label="Done" className="mt-0.5 size-5 shrink-0 text-signed" />
              ) : (
                <Circle aria-label="To do" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              )}
              <div>
                <h3 className={cn('font-semibold', step.isDone && 'text-muted-foreground')}>{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.detail}</p>
              </div>
            </div>
            {!step.isDone && (
              <Button asChild variant="outline">
                <Link href={step.href}>{step.action}</Link>
              </Button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
