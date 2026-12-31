'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { OnboardingStepProps } from '../onboarding-wizard/onboarding-wizard.interface';
import { StepFrame } from '../step-frame';

const SIGNER_THING = { title: 'Add who signs', description: 'With their medical council registration number', href: '/settings?tab=signatures' };

const NEXT_THINGS = [
  { title: 'Add your staff', description: 'Each person gets their own sign-in', href: '/settings?tab=team' },
  { title: 'Set up your letterhead', description: 'Only if you print on your own paper', href: '/settings?tab=branding' },
  { title: 'Check the normal ranges', description: 'With the person who signs', href: '/panels' },
];

export function StepFinish({ saved }: OnboardingStepProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const canSign = Boolean(saved.signer?.councilRegistrationNumber?.trim());

  const openLab = (href: string) => {
    // Everything asked before the lab existed is out of date now.
    void queryClient.invalidateQueries();
    router.push(href);
  };

  return (
    <StepFrame
      title={`${saved.lab?.name} is ready`}
      description={canSign ? 'You can start now.' : 'You can register samples now. Before the first report goes out, add who signs.'}
      report={saved}
      actions={
        <>
          <Button type="button" onClick={() => openLab('/reports/new')} className="h-13 flex-1 sm:h-13">
            Register the first sample
          </Button>
          <Button type="button" variant="outline" onClick={() => openLab('/')} className="h-13 sm:h-13">
            Open Pathiq
          </Button>
        </>
      }
    >
      <ul className="border-b border-line">
        {[...(canSign ? [] : [SIGNER_THING]), ...NEXT_THINGS].map(({ title, description, href }) => (
          <li key={href} className="border-t border-line">
            <button type="button" onClick={() => openLab(href)} className="flex min-h-16 w-full items-center justify-between gap-4 text-left hover:text-primary">
              <span>
                <span className="block text-base font-semibold">{title}</span>
                <span className="text-muted-foreground">{description}</span>
              </span>
              <ChevronRight className="size-5 shrink-0" />
            </button>
          </li>
        ))}
      </ul>
    </StepFrame>
  );
}
