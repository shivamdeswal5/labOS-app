'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { ColorField } from '@/components/form/color-field';
import { RadioCardField } from '@/components/form/radio-card-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { MmStepper } from '@/components/shared/mm-stepper';
import { ReportLetterhead } from '@/components/shared/report-letterhead';
import type { LabProfile } from '@/features/labs/labs.interface';
import { useUpdateLab } from '@/features/labs/update-lab/use-update-lab';
import { REPORT_COLORS } from '@/lib/report-colors';
import { FOOTER_MARGIN_MM, hasPrintedFooter, hasPrintedHeader, HEADER_MARGIN_MM, STATIONERY_OPTIONS } from '@/lib/stationery';
import { SaveBar } from '../save-bar';
import { toFormValues, toUpdateLabDto } from './report-design-form.formatter';
import { reportDesignSchema, type ReportDesignValues } from './report-design-form.schema';

interface ReportDesignFormProps {
  lab: LabProfile;
}

/** How printed reports look, and which paper they are printed on. */
export function ReportDesignForm({ lab }: ReportDesignFormProps) {
  'use no memo';
  const updateLab = useUpdateLab();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<ReportDesignValues>({ resolver: zodResolver(reportDesignSchema), defaultValues: toFormValues(lab) });
  const [tagline, accentColor, stationeryType] = useWatch({ control, name: ['tagline', 'accentColor', 'printSettings.stationeryType'] });

  const save = handleSubmit((values) => updateLab.mutate(toUpdateLabDto(values), { onSuccess: (saved) => reset(toFormValues(saved)) }));

  return (
    <form onSubmit={save} noValidate className="max-w-3xl p-5 space-y-5 bg-card rounded-xl border border-border">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-muted-foreground">Top of your reports</p>
        <div className="p-4 bg-white rounded-lg border border-border">
          <ReportLetterhead lab={{ ...lab, tagline, accentColor }} />
        </div>
      </div>
      <TextField control={control} name="tagline" label="Line under the lab name" hint="Optional." />
      <ColorField control={control} name="accentColor" label="Colour of the headings" presets={REPORT_COLORS} />
      <TextareaField control={control} name="footerNote" label="Note at the bottom of every report" rows={2} />

      <RadioCardField control={control} name="printSettings.stationeryType" label="Paper you print on" options={STATIONERY_OPTIONS} />
      {hasPrintedHeader(stationeryType) && (
        <div className="flex flex-wrap gap-6">
          <Controller
            control={control}
            name="printSettings.headerMarginMm"
            render={({ field }) => (
              <MmStepper
                label="Empty space on top"
                hint="Measure the printed part of your letterhead."
                value={field.value}
                onChange={field.onChange}
                {...HEADER_MARGIN_MM}
              />
            )}
          />
          {hasPrintedFooter(stationeryType) && (
            <Controller
              control={control}
              name="printSettings.footerMarginMm"
              render={({ field }) => (
                <MmStepper label="Empty space at the bottom" value={field.value} onChange={field.onChange} {...FOOTER_MARGIN_MM} />
              )}
            />
          )}
        </div>
      )}
      <p className="text-xs text-muted-foreground">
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
  );
}
