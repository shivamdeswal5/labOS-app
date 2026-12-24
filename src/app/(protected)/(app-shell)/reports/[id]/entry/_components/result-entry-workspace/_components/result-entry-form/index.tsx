'use client';

import { useRBAC } from '@/hooks/use-rbac';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { printedPanelsOf } from '@/lib/printed-parameter';
import { rulesFor } from '@/lib/report-status';
import type { SaveState } from '../../use-save-results';
import { orderedTests, testsWithoutResult } from '../../result-entry-workspace.formatter';
import { EntryActions } from './_components/entry-actions';
import { PanelFields } from './_components/panel-fields';
import { RemarksField } from './_components/remarks-field';
import { focusNextResult } from './focus-next-result';
import { useEntryShortcuts } from './use-entry-shortcuts';

interface ResultEntryFormProps {
  report: DetailedReport;
  values: Record<string, string>;
  remarks: string;
  onValueChange: (parameterId: string, value: string) => void;
  onRemarksChange: (remarks: string) => void;
  /** Saves what changed. Called when a field is left, never while typing: half a number could raise a critical alert. */
  onSave: () => void;
  saveState: SaveState;
  onFinalize: () => void;
  isFinalizing: boolean;
}

export function ResultEntryForm({
  report,
  values,
  remarks,
  onValueChange,
  onRemarksChange,
  onSave,
  saveState,
  onFinalize,
  isFinalizing,
}: ResultEntryFormProps) {
  const { can } = useRBAC();
  const testCount = orderedTests(report).length;
  const enteredCount = testCount - testsWithoutResult(report, values).length;

  const { canEditResults } = rulesFor(report);
  const canSubmit = canEditResults && enteredCount > 0 && !isFinalizing;
  const canSign = can('REPORTS:FINALIZE');

  useEntryShortcuts({
    onSave,
    onSign: canSubmit && canSign ? onFinalize : undefined,
  });

  return (
    <div className="rounded-2xl bg-card shadow-sheet">
      <div className="space-y-6 p-3 sm:p-5" onBlur={onSave}>
        <p className="hidden text-muted-foreground sm:block">Press Enter to go to the next test.</p>
        <div className="space-y-6" onKeyDown={focusNextResult}>
          {printedPanelsOf(report).map((panel) => (
            <PanelFields
              key={panel.id}
              panel={panel}
              values={values}
              patientSex={report.patient?.sex}
              isDisabled={!canEditResults}
              onValueChange={onValueChange}
            />
          ))}
        </div>
        <RemarksField report={report} values={values} remarks={remarks} onRemarksChange={onRemarksChange} />
      </div>

      <EntryActions
        report={report}
        enteredCount={enteredCount}
        testCount={testCount}
        canSubmit={canSubmit}
        canSign={canSign}
        onSave={onSave}
        saveState={saveState}
        onFinalize={onFinalize}
        isFinalizing={isFinalizing}
      />
    </div>
  );
}
