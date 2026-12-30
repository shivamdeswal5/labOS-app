'use client';

import { FormError } from '@/components/form/form-error';
import { MmStepper } from '@/components/shared/mm-stepper';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ChoiceGroup } from '@/components/ui/choice-group';
import type { LabPrintSettings } from '@/features/labs/labs.interface';
import { useUpdateLab } from '@/features/labs/update-lab/use-update-lab';
import { useRBAC } from '@/hooks/use-rbac';
import { FOOTER_MARGIN_MM, hasPrintedFooter, hasPrintedHeader, HEADER_MARGIN_MM, STATIONERY_OPTIONS } from '@/lib/stationery';
import { SideSection } from '@/components/layout/side-section';

interface PaperChoiceProps {
  settings: LabPrintSettings;
  /** True while the settings differ from the ones saved for the lab. */
  isChanged: boolean;
  onChange: (settings: LabPrintSettings) => void;
  onReset: () => void;
  isBlankAreaVisible: boolean;
  onBlankAreaVisibleChange: (isVisible: boolean) => void;
  className?: string;
}

/** Which paper is in the printer. Anyone can change it for one print; only the owner can save it for the lab. */
export function PaperChoice({ settings, isChanged, onChange, onReset, isBlankAreaVisible, onBlankAreaVisibleChange, className }: PaperChoiceProps) {
  const { can } = useRBAC();
  const updateLab = useUpdateLab();
  const { stationeryType, headerMarginMm, footerMarginMm } = settings;

  return (
    <SideSection className={className}>
      <h2 className="mb-2 font-semibold">Paper in the printer</h2>
      <ChoiceGroup
        label="Paper in the printer"
        options={STATIONERY_OPTIONS}
        value={stationeryType}
        onChange={(next) => onChange({ ...settings, stationeryType: next })}
      />
      <p className="mt-2 text-sm text-muted-foreground">{STATIONERY_OPTIONS.find(({ value }) => value === stationeryType)?.description}</p>

      {hasPrintedHeader(stationeryType) && (
        <div className="mt-4 space-y-4">
          <MmStepper label="Empty space on top" value={headerMarginMm} {...HEADER_MARGIN_MM} onChange={(next) => onChange({ ...settings, headerMarginMm: next })} />
          {hasPrintedFooter(stationeryType) && (
            <MmStepper
              label="Empty space at the bottom"
              value={footerMarginMm}
              {...FOOTER_MARGIN_MM}
              onChange={(next) => onChange({ ...settings, footerMarginMm: next })}
            />
          )}
          <label className="flex min-h-11 cursor-pointer items-center gap-2">
            <Checkbox checked={isBlankAreaVisible} onChange={(event) => onBlankAreaVisibleChange(event.target.checked)} />
            Show the empty space here
          </label>
        </div>
      )}

      {isChanged && (
        <div className="mt-2 flex flex-wrap gap-x-4">
          <Button type="button" variant="link" onClick={onReset} className="px-0">
            Undo
          </Button>
          {can('SETTINGS:LAB_PROFILE') && (
            <Button
              type="button"
              variant="link"
              onClick={() => updateLab.mutate({ printSettings: settings }, { onSuccess: onReset })}
              disabled={updateLab.isPending}
              className="px-0"
            >
              {updateLab.isPending ? 'Saving…' : 'Use for all reports'}
            </Button>
          )}
        </div>
      )}
      <FormError title="The paper settings were not saved" error={updateLab.error} />
    </SideSection>
  );
}
