'use client';
'use no memo';

import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { ChoiceField } from '@/components/form/choice-field';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { MasterPanel } from '@/features/panels/panels.interface';
import type { PanelSectionRequest } from '@/features/panels/update-panel/update-panel.interface';
import { useUpdatePanel } from '@/features/panels/update-panel/use-update-panel';
import { withoutResult, withResult, withResultMovedUp } from '../../test-sections';
import { RangeFields } from './_components/range-fields';
import { toResultRequest, toResultValues } from './result-drawer.formatter';
import { resultSchema, type ResultValues } from './result-drawer.schema';

interface ResultDrawerProps {
  test: MasterPanel;
  /** Left out for a new result. */
  resultId?: string;
  onClose: () => void;
}

const KIND_OPTIONS = [
  { value: 'NUMBER', label: 'Number' },
  { value: 'DROPDOWN', label: 'Choices' },
  { value: 'TEXT', label: 'Words' },
];
/** Offered only where it is already used: a grid has no editor yet. */
const GRID_OPTION = { value: 'GRID', label: 'Grid' };
const FIRST_HEADING = 'Results';

/** One result of a test: its unit, its normal numbers, and the numbers at which the doctor is phoned. */
export function ResultDrawer({ test, resultId, onClose }: ResultDrawerProps) {
  const updatePanel = useUpdatePanel();
  const headingsId = useId();
  const section = test.sections.find(({ parameters }) => parameters.some(({ id }) => id === resultId));
  const saved = section?.parameters.find(({ id }) => id === resultId);
  const { control, handleSubmit } = useForm<ResultValues>({
    resolver: zodResolver(resultSchema),
    defaultValues: toResultValues(saved, (section ?? test.sections.at(-1))?.name ?? FIRST_HEADING),
  });
  const inputType = useWatch({ control, name: 'inputType' });

  const saveSections = (sections: PanelSectionRequest[]) => updatePanel.mutate({ id: test.id, dto: { sections } }, { onSuccess: onClose });
  const save = handleSubmit((values) => saveSections(withResult(test, toResultRequest(values, saved), values.heading)));

  return (
    <Drawer isOpen onClose={onClose} title={saved ? 'Edit result' : 'Add a result'} description={test.name} isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <TextField control={control} name="name" label="Name of the result" autoComplete="off" />
        <ChoiceField control={control} name="inputType" label="The result is" options={inputType === 'GRID' ? [...KIND_OPTIONS, GRID_OPTION] : KIND_OPTIONS} />
        {inputType === 'NUMBER' ? (
          <>
            <TextField control={control} name="unit" label="Unit" placeholder="For example g/dL" autoComplete="off" />
            <RangeFields control={control} />
          </>
        ) : (
          <>
            {inputType === 'DROPDOWN' && <TextField control={control} name="choices" label="Choices, with a comma between them" placeholder="Absent, Trace, 1+, 2+" autoComplete="off" />}
            <TextField control={control} name="usual" label="The usual answer" placeholder="For example Absent" autoComplete="off" />
          </>
        )}
        <TextField control={control} name="heading" label="Under which heading on the report" list={headingsId} autoComplete="off" />
        <datalist id={headingsId}>
          {test.sections.map(({ id, name }) => (
            <option key={id} value={name} />
          ))}
        </datalist>
        {saved && (
          <div className="flex flex-wrap gap-x-6">
            {section?.parameters[0].id !== saved.id && (
              <Button type="button" variant="link" disabled={updatePanel.isPending} onClick={() => saveSections(withResultMovedUp(test, saved.id))} className="px-0">
                Move up in the list
              </Button>
            )}
            <Button type="button" variant="link" disabled={updatePanel.isPending} onClick={() => saveSections(withoutResult(test, saved.id))} className="px-0 text-destructive">
              Remove this result
            </Button>
          </div>
        )}
        <DrawerFoot>
          <FormError title="The result was not saved" error={updatePanel.error} />
          <Button type="submit" disabled={updatePanel.isPending} className="w-full">
            {updatePanel.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
