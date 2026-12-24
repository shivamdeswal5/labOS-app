'use client';

import { FormError } from '@/components/form/form-error';
import { MmStepper } from '@/components/shared/mm-stepper';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import type { LabPrintSettings } from '@/features/labs/labs.interface';
import { useUpdateLab } from '@/features/labs/update-lab/use-update-lab';
import { useRBAC } from '@/hooks/use-rbac';
import { FOOTER_MARGIN_MM, hasPrintedFooter, hasPrintedHeader, HEADER_MARGIN_MM, STATIONERY_OPTIONS } from '@/lib/stationery';

interface PrintSettingsPanelProps {
  settings: LabPrintSettings;
  /** True while the settings differ from the ones saved for the lab. */
  isChanged: boolean;
  onChange: (settings: LabPrintSettings) => void;
  onReset: () => void;
  isBlankAreaVisible: boolean;
  onBlankAreaVisibleChange: (isVisible: boolean) => void;
}

/** Which paper is in the printer. Anyone can change it for one print; only the owner can save it for the lab. */
export function PrintSettingsPanel({
  settings,
  isChanged,
  onChange,
  onReset,
  isBlankAreaVisible,
  onBlankAreaVisibleChange,
}: PrintSettingsPanelProps) {
  const { can } = useRBAC();
  const updateLab = useUpdateLab();
  const { stationeryType, headerMarginMm, footerMarginMm } = settings;
  const option = STATIONERY_OPTIONS.find(({ value }) => value === stationeryType);

  return (
    <section aria-label="Paper" className="space-y-3 p-3 rounded-xl bg-card border border-border print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <SegmentedTabs
            label="Paper in the printer"
            tabs={STATIONERY_OPTIONS}
            value={stationeryType}
            onChange={(next) => onChange({ ...settings, stationeryType: next })}
          />
          <p className="text-sm text-muted-foreground">{option?.description}</p>
        </div>
        {isChanged && (
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onReset}>
              Undo changes
            </Button>
            {can('SETTINGS:LAB_PROFILE') && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => updateLab.mutate({ printSettings: settings }, { onSuccess: onReset })}
                disabled={updateLab.isPending}
              >
                {updateLab.isPending ? 'Saving…' : 'Save for all reports'}
              </Button>
            )}
          </div>
        )}
      </div>

      {hasPrintedHeader(stationeryType) && (
        <div className="flex flex-wrap items-start gap-6 pt-3 border-t border-border">
          <MmStepper
            label="Empty space on top"
            value={headerMarginMm}
            {...HEADER_MARGIN_MM}
            onChange={(next) => onChange({ ...settings, headerMarginMm: next })}
          />
          {hasPrintedFooter(stationeryType) && (
            <MmStepper
              label="Empty space at the bottom"
              value={footerMarginMm}
              {...FOOTER_MARGIN_MM}
              onChange={(next) => onChange({ ...settings, footerMarginMm: next })}
            />
          )}
          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer self-end pb-1.5">
            <Checkbox checked={isBlankAreaVisible} onChange={(event) => onBlankAreaVisibleChange(event.target.checked)} />
            Show the empty space on screen
          </label>
        </div>
      )}

      <FormError title="The paper settings were not saved" error={updateLab.error} />
    </section>
  );
}
