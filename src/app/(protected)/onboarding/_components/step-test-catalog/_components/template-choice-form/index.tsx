'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import type { PanelTemplate } from '@/features/panels/list-templates/list-templates.interface';
import { useSeedTemplates } from '@/features/panels/seed-templates/use-seed-templates';
import type { OnboardingStepProps } from '../../../onboarding-wizard/onboarding-wizard.interface';
import { StepFrame } from '../../../step-frame';
import { toSeedTemplatesDto } from '../../step-test-catalog.formatter';
import { testCatalogSchema, type TestCatalogValues } from '../../step-test-catalog.schema';
import { TemplateRow } from '../template-row';

interface TemplateChoiceFormProps extends OnboardingStepProps {
  templates: PanelTemplate[];
}

export function TemplateChoiceForm({ templates, onNext, onBack }: TemplateChoiceFormProps) {
  'use no memo';
  const seedTemplates = useSeedTemplates();
  const [search, setSearch] = useState('');
  const { control, handleSubmit } = useForm<TestCatalogValues>({
    resolver: zodResolver(testCatalogSchema),
    defaultValues: { tests: templates.map(({ id, defaultPrice }) => ({ templateId: id, isSelected: false, price: defaultPrice })) },
  });
  const tests = useWatch({ control, name: 'tests' });
  const selectedCount = tests.filter(({ isSelected }) => isSelected).length;

  const matches = ({ name, category }: PanelTemplate) => `${name} ${category}`.toLowerCase().includes(search.trim().toLowerCase());
  const save = handleSubmit(
    (values) => seedTemplates.mutate(toSeedTemplatesDto(values), { onSuccess: onNext }),
    () => setSearch(''), // so the row with the mistake is visible
  );

  return (
    <form onSubmit={save} noValidate>
      <StepFrame
        title="Your tests"
        description="Tick the tests your lab does and set your own prices. You can change them later, or add others, under Panels."
        actions={
          <>
            <Button type="button" variant="outline" onClick={onBack} className="mr-auto">
              Back
            </Button>
            <Button type="submit" disabled={selectedCount === 0 || seedTemplates.isPending}>
              {seedTemplates.isPending ? 'Saving…' : `Add ${selectedCount} ${selectedCount === 1 ? 'test' : 'tests'}`}
            </Button>
          </>
        }
      >
        <FormError title="The tests were not added" error={seedTemplates.error} />
        <SearchInput label="Search tests" placeholder="Search tests" value={search} onChange={setSearch} />
        <div className="max-h-96 overflow-y-auto rounded-lg border border-border divide-y divide-border">
          {templates.map((template, index) => matches(template) && <TemplateRow key={template.id} template={template} index={index} control={control} />)}
          {!templates.some(matches) && <p className="p-6 text-center text-sm text-muted-foreground">No test matches your search.</p>}
        </div>
      </StepFrame>
    </form>
  );
}
