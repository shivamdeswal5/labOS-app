'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { StepFrame } from '../step-frame';

const NEXT_THINGS = [
  'Register your first sample under New sample.',
  'If you print on your own letterhead, set the empty space under Settings → Report design.',
  'Add your staff under Settings → Team. Each person gets their own sign-in.',
];

export function StepFinish() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const openLab = () => {
    // Everything asked before the lab existed is out of date now.
    void queryClient.invalidateQueries();
    router.push('/');
  };

  return (
    <StepFrame
      title="Your lab is ready"
      description="Everything you entered is saved."
      actions={
        <Button type="button" onClick={openLab}>
          Open LabOS
        </Button>
      }
    >
      <p className="text-sm font-semibold">What to do next</p>
      <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
        {NEXT_THINGS.map((thing) => (
          <li key={thing}>{thing}</li>
        ))}
      </ul>
    </StepFrame>
  );
}
