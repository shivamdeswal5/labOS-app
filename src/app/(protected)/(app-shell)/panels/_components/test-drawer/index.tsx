'use client';
'use no memo';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { CheckboxField } from '@/components/form/checkbox-field';
import { ChoiceField } from '@/components/form/choice-field';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { useCreatePanel } from '@/features/panels/create-panel/use-create-panel';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { useUpdatePanel } from '@/features/panels/update-panel/use-update-panel';
import { formatCurrency } from '@/lib/formatters';
import { panelCategoryOptions } from '../../panels.constants';
import { SPECIMENS_HINT, splitLines } from '../specimen-lines';
import { testSchema, type TestValues } from './test-drawer.schema';

interface TestDrawerProps {
  /** Left out for a new test. */
  test?: MasterPanel;
  tests: MasterPanel[];
  onClose: () => void;
  onSaved: (testId: string) => void;
}

const describeProfit = (price: number, cost: number) =>
  price >= cost ? `${formatCurrency(price - cost)} left from each test` : `You lose ${formatCurrency(cost - price)} on each test`;

export function TestDrawer({ test, tests, onClose, onSaved }: TestDrawerProps) {
  const createPanel = useCreatePanel();
  const updatePanel = useUpdatePanel();
  const { isPending, error } = test ? updatePanel : createPanel;
  const { control, handleSubmit } = useForm<TestValues>({
    resolver: zodResolver(testSchema({ takenNames: tests.filter(({ id }) => id !== test?.id).map(({ name }) => name), isNew: !test })),
    defaultValues: {
      name: test?.name ?? '',
      code: test?.code ?? '',
      category: test?.category ?? '',
      price: test?.price,
      cost: test?.cost ?? undefined,
      specimens: test?.specimens.join('\n') ?? '',
      tatMinutes: test?.tatMinutes ?? undefined,
      needsFasting: test?.needsFasting ?? false,
      firstResult: '',
    },
  });
  const [price, cost] = useWatch({ control, name: ['price', 'cost'] });

  const save = handleSubmit(({ firstResult, ...values }) => {
    const details = {
      ...values,
      code: values.code || null,
      cost: values.cost ?? null,
      tatMinutes: values.tatMinutes ?? null,
      specimens: splitLines(values.specimens),
    };
    if (test) return updatePanel.mutate({ id: test.id, dto: details }, { onSuccess: () => onSaved(test.id) });
    // The unit and normal range stay empty for the lab to fill in: an invented range would mark real patients.
    const sections = [{ name: 'Results', sortOrder: 1, parameters: [{ name: firstResult, inputType: 'NUMBER' as const, sortOrder: 1 }] }];
    createPanel.mutate({ ...details, sections }, { onSuccess: ({ id }) => onSaved(id) });
  });

  return (
    <Drawer isOpen onClose={onClose} title={test ? 'Edit test' : 'Add a test'} isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <TextField control={control} name="name" label="Name of the test" autoComplete="off" />
        <ChoiceField control={control} name="category" label="Department" options={panelCategoryOptions(test?.category)} />
        <TextareaField control={control} name="specimens" label="Samples" rows={2} placeholder="Whole blood, EDTA 2 mL (purple top)" hint={SPECIMENS_HINT} />
        <CheckboxField
          control={control}
          name="needsFasting"
          label="The patient must be fasting"
          description="Set by itself when this test is booked for a home visit."
          className="rounded-lg border border-border px-3.5 py-3 has-checked:border-primary has-checked:bg-chosen"
        />
        <div className="grid grid-cols-2 items-start gap-3">
          <NumberField control={control} name="price" label="Price (₹)" min={0} step="any" />
          <NumberField control={control} name="cost" label="Cost to you (₹)" min={0} step="any" />
        </div>
        {price !== undefined && cost !== undefined && (
          <p role="status" className="font-semibold">
            {describeProfit(price, cost)}
          </p>
        )}
        <div className="grid grid-cols-2 items-start gap-3">
          <NumberField control={control} name="tatMinutes" label="Ready in (minutes)" min={1} inputMode="numeric" />
          <TextField control={control} name="code" label="Short code" placeholder="BIO-09" inputClassName="uppercase" autoComplete="off" />
        </div>
        {!test && <TextField control={control} name="firstResult" label="First result it measures" placeholder="For example HbA1c" autoComplete="off" />}
        <DrawerFoot>
          <FormError title="The test was not saved" error={error} />
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
