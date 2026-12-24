'use client';
'use no memo';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Notice, type NoticeMessage } from '@/components/shared/notice';
import { Button } from '@/components/ui/button';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { useUpdatePanel } from '@/features/panels/update-panel/use-update-panel';
import { formatDateTime } from '@/lib/formatters';
import { panelCategoryOptions } from '../../panels.constants';
import { PanelSectionFields } from './_components/panel-section-fields';
import { EMPTY_PARAMETER, toFormValues, toPayload } from './panel-editor.formatter';
import { panelEditorSchema, type PanelEditorValues } from './panel-editor.schema';

interface PanelEditorProps {
  panel: MasterPanel;
  /** Tells the page whether leaving would lose work. */
  onUnsavedChange: (hasUnsavedChanges: boolean) => void;
}

export function PanelEditor({ panel, onUnsavedChange }: PanelEditorProps) {
  const updatePanel = useUpdatePanel();
  const [notice, setNotice] = useState<NoticeMessage | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, errors },
  } = useForm<PanelEditorValues>({ resolver: zodResolver(panelEditorSchema), defaultValues: toFormValues(panel) });
  const { fields: sections, append, remove } = useFieldArray({ control, name: 'sections' });

  useEffect(() => {
    onUnsavedChange(isDirty);
    return () => onUnsavedChange(false);
  }, [isDirty, onUnsavedChange]);

  const savePanel = handleSubmit((values) => {
    setNotice(null);
    updatePanel.mutate(
      { id: panel.id, dto: toPayload(values) },
      {
        onSuccess: (savedPanel) => {
          // New rows get their ids here; without them a second save would add the same rows again.
          reset(toFormValues(savedPanel));
          setNotice({ tone: 'success', text: `${savedPanel.name} is saved.` });
        },
      },
    );
  });

  return (
    <form onSubmit={savePanel} noValidate className="space-y-4">
      <section className="p-4 bg-card rounded-xl border border-border shadow-sm space-y-4">
        <TextField control={control} name="name" label="Test name" required />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.8fr_.8fr_1fr]">
          <SelectField control={control} name="category" label="Category" options={panelCategoryOptions(panel.category)} />
          <TextField control={control} name="specimenType" label="Sample" className="sm:col-span-2 lg:col-span-1" />
          <NumberField control={control} name="price" label="Price (₹)" min={0} required />
          <NumberField control={control} name="tatMinutes" label="Time to report (minutes)" min={1} inputMode="numeric" />
        </div>
      </section>

      {sections.map((section, index) => (
        <PanelSectionFields key={section.id} control={control} index={index} onRemove={() => remove(index)} />
      ))}
      <Button type="button" variant="outline" onClick={() => append({ name: '', parameters: [EMPTY_PARAMETER] })} className="gap-1.5 text-sm">
        <Plus className="w-3.5 h-3.5" />
        Add a heading
      </Button>

      <div className="sticky bottom-0 p-3 bg-card rounded-xl border border-border shadow-md space-y-3">
        <Notice notice={isDirty ? null : notice} onDismiss={() => setNotice(null)} />
        <FormError title="The test was not saved" error={updatePanel.error} />
        {Object.keys(errors).length > 0 && (
          <p role="alert" className="text-sm text-destructive">
            Some fields need your attention. They are marked in red above.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            {isDirty ? 'You have unsaved changes.' : `Last changed ${formatDateTime(panel.updatedAt)}`}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => reset()} disabled={!isDirty || updatePanel.isPending}>
              Undo changes
            </Button>
            <Button type="submit" disabled={!isDirty || updatePanel.isPending}>
              {updatePanel.isPending ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
