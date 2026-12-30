'use client';

import type { ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckboxField } from '@/components/form/checkbox-field';
import { ChoiceField } from '@/components/form/choice-field';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { SampleTube } from '@/components/ui/sample-tube';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useUpdateCollectionStatus } from '@/features/collections/update-collection-status/use-update-collection-status';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { formatCurrency } from '@/lib/formatters';
import { formatPatientAge } from '@/lib/patient-age';
import { billOf, tubesOf } from '../../../../visits.formatter';
import { takeSamplesSchema, type TakeSamplesValues } from './take-samples-drawer.schema';

interface TakeSamplesDrawerProps {
  visit: CollectionRequest;
  panels: MasterPanel[];
  onClose: () => void;
  /** Blood could not be taken. */
  onStop: () => void;
}

const MEAL_OPTIONS = [
  { value: 'LONG_AGO', label: '8 hours ago or more' },
  { value: 'RECENT', label: 'Less than 8 hours ago' },
];
const METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Card' },
];

/** The steps at the door, in the order they are done: the right person, fasting, labels, then money. */
export function TakeSamplesDrawer({ visit, panels, onClose, onStop }: TakeSamplesDrawerProps) {
  const updateStatus = useUpdateCollectionStatus();
  const tubes = tubesOf(visit, panels);
  const bill = billOf(visit, panels);
  const { control, handleSubmit } = useForm<TakeSamplesValues>({
    resolver: zodResolver(takeSamplesSchema({ isFastingRequired: visit.isFastingRequired, bill })),
    defaultValues: {
      isIdentityChecked: false,
      lastMeal: '',
      tubes: tubes.map(({ specimen }) => ({ specimen, barcode: '' })),
      advanceMethod: 'CASH',
    },
  });
  const [lastMeal, typedTubes, advance = 0] = useWatch({ control, name: ['lastMeal', 'tubes', 'advance'] });

  const save = handleSubmit((values) =>
    updateStatus.mutate(
      {
        id: visit.id,
        dto: {
          status: 'SAMPLE_COLLECTED',
          samples: values.tubes,
          ...(visit.isFastingRequired && { isFastingConfirmed: values.lastMeal === 'LONG_AGO' }),
          ...(values.advance && { advanceAmount: values.advance, advanceMethod: values.advanceMethod }),
        },
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <Drawer isOpen onClose={onClose} title="Take the samples" isFullOnPhone>
      <form onSubmit={save} noValidate>
        <ol className="space-y-6 pt-1">
          <Step title="Ask their full name and age">
            <CheckboxField
              control={control}
              name="isIdentityChecked"
              label={`They said ${[visit.patientName, formatPatientAge(visit.patientAge)].filter(Boolean).join(', ')}`}
              className="rounded-lg border border-border px-3.5 py-3 has-checked:border-primary has-checked:bg-chosen"
            />
          </Step>
          {visit.isFastingRequired && (
            <Step title="Ask when they last ate">
              <ChoiceField control={control} name="lastMeal" label="When they last ate" isLabelHidden options={MEAL_OPTIONS} />
              {lastMeal === 'RECENT' && (
                <p className="mt-2.5 rounded-[14px] bg-caution-wash px-4 py-3.5 text-caution">Phone the lab before you take the sample.</p>
              )}
            </Step>
          )}
          <Step title="Label each tube before you leave">
            {tubes.map(({ key, name, specimen, tests }, index) => (
              <div key={key} className="grid grid-cols-[30px_minmax(0,1fr)_minmax(0,148px)] items-start gap-3.5 py-2">
                <SampleTube specimen={specimen} level={typedTubes[index].barcode.trim() ? 1 : 0} />
                <span className="min-w-0 pt-0.5">
                  <strong className="block font-semibold">{name}</strong>
                  <span className="block text-sm text-muted-foreground">{tests.join(', ')}</span>
                </span>
                <TextField control={control} name={`tubes.${index}.barcode`} label={<span className="sr-only">Label number, {name}</span>} placeholder="Label number" autoComplete="off" className="space-y-0" />
              </div>
            ))}
          </Step>
          <Step title="Did they give an advance?">
            <div className="flex items-start justify-between gap-3.5">
              <p className="pt-3 text-muted-foreground">Only if they want to. {bill > 0 && `The bill is ${formatCurrency(bill)}.`}</p>
              <NumberField control={control} name="advance" label={<span className="sr-only">Advance in rupees</span>} placeholder="0" min={0} className="w-32 shrink-0 space-y-0" inputClassName="text-right" />
            </div>
            {advance > 0 && <ChoiceField control={control} name="advanceMethod" label="How they paid" isLabelHidden options={METHOD_OPTIONS} className="mt-2.5" />}
          </Step>
        </ol>
        <Button type="button" variant="link" onClick={onStop} className="mt-4 px-0 font-normal text-destructive">
          Could not take the sample
        </Button>
        <DrawerFoot>
          <FormError title="The samples were not saved" error={updateStatus.error} />
          <Button type="submit" disabled={updateStatus.isPending} className="w-full">
            {updateStatus.isPending ? 'Saving…' : 'Samples taken'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li>
      <h3 className="mb-2 text-base font-semibold">{title}</h3>
      {children}
    </li>
  );
}
