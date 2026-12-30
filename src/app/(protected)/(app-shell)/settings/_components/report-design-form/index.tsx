'use client';
'use no memo';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { ChoiceField } from '@/components/form/choice-field';
import { ColorField } from '@/components/form/color-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { MmStepper } from '@/components/shared/mm-stepper';
import type { LabProfile } from '@/features/labs/labs.interface';
import { useUpdateLab } from '@/features/labs/update-lab/use-update-lab';
import { REPORT_COLORS } from '@/lib/report-colors';
import { FOOTER_MARGIN_MM, hasPrintedFooter, hasPrintedHeader, HEADER_MARGIN_MM, STATIONERY_OPTIONS } from '@/lib/stationery';
import { SaveBar } from '../save-bar';
import { SectionColumns } from '../section-columns';
import { PaperPreview } from './_components/paper-preview';
import { toFormValues, toUpdateLabDto } from './report-design-form.formatter';
import { reportDesignSchema, type ReportDesignValues } from './report-design-form.schema';

/** How printed reports look, and which paper they are printed on. */
export function ReportDesignForm({ lab }: { lab: LabProfile }) {
  const updateLab = useUpdateLab();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<ReportDesignValues>({ resolver: zodResolver(reportDesignSchema), defaultValues: toFormValues(lab) });
  const [tagline, accentColor, footerNote, printSettings] = useWatch({ control, name: ['tagline', 'accentColor', 'footerNote', 'printSettings'] });
  const { stationeryType } = printSettings;

  const save = handleSubmit((values) => updateLab.mutate(toUpdateLabDto(values), { onSuccess: (saved) => reset(toFormValues(saved)) }));

  return (
    <SectionColumns previewTitle="One page" preview={<PaperPreview lab={{ ...lab, tagline, accentColor }} footerNote={footerNote} printSettings={printSettings} />}>
      <form onSubmit={save} noValidate className="space-y-5">
        <div>
          <ChoiceField control={control} name="printSettings.stationeryType" label="Paper in the printer" options={STATIONERY_OPTIONS} />
          <p className="mt-2 text-sm text-muted-foreground">{STATIONERY_OPTIONS.find(({ value }) => value === stationeryType)?.description}</p>
        </div>
        {hasPrintedHeader(stationeryType) && (
          <Controller
            control={control}
            name="printSettings.headerMarginMm"
            render={({ field }) => (
              <MmStepper label="Empty space on top" hint="Measure the printed part of your letterhead." value={field.value} onChange={field.onChange} {...HEADER_MARGIN_MM} />
            )}
          />
        )}
        {hasPrintedFooter(stationeryType) && (
          <Controller
            control={control}
            name="printSettings.footerMarginMm"
            render={({ field }) => <MmStepper label="Empty space at the bottom" value={field.value} onChange={field.onChange} {...FOOTER_MARGIN_MM} />}
          />
        )}
        <TextField control={control} name="tagline" label="Line under the lab name" />
        <ColorField control={control} name="accentColor" label="Colour of the headings" presets={REPORT_COLORS} />
        <TextareaField control={control} name="footerNote" label="Note at the end of every report" rows={2} />
        <p className="text-sm text-muted-foreground">
          Downloaded PDFs and the patient&apos;s online report always show your lab name, whatever paper you print on.
        </p>
        <SaveBar
          isDirty={isDirty}
          isSaving={updateLab.isPending}
          isSaved={updateLab.isSuccess}
          error={updateLab.error}
          onDiscard={() => {
            updateLab.reset();
            reset();
          }}
        />
      </form>
    </SectionColumns>
  );
}
