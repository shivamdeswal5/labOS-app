'use client';

import { QueryErrorState, TableSkeleton } from '@/components/shared';
import { useListTemplates } from '@/features/panels/list-templates/use-list-templates';
import type { OnboardingStepProps } from '../onboarding-wizard/onboarding-wizard.interface';
import { TemplateChoiceForm } from './_components/template-choice-form';

/** The lab picks from the ready-made tests and sets its own prices. */
export function StepTestCatalog(props: OnboardingStepProps) {
  const { data: templates, error, refetch, isFetching } = useListTemplates();

  if (templates) return <TemplateChoiceForm templates={templates} {...props} />;
  if (error) {
    return <QueryErrorState title="The list of tests could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} className="m-6" />;
  }
  return <TableSkeleton rows={6} columns={2} />;
}
