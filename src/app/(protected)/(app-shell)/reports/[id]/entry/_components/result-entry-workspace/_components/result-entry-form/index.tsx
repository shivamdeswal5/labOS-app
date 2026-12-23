'use client';

import { FileCheck2, Keyboard } from 'lucide-react';
import { useRBAC } from '@/hooks/use-rbac';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { printedPanelsOf } from '@/lib/printed-parameter';
import { rulesFor } from '@/lib/report-status';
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
  onSaveDraft: () => void;
  onFinalize: () => void;
  isSaving: boolean;
  isFinalizing: boolean;
}

export function ResultEntryForm({
  report,
  values,
  remarks,
  onValueChange,
  onRemarksChange,
  onSaveDraft,
  onFinalize,
  isSaving,
  isFinalizing,
}: ResultEntryFormProps) {
  const { can } = useRBAC();
  const testCount = orderedTests(report).length;
  const enteredCount = testCount - testsWithoutResult(report, values).length;

  const { canEditResults } = rulesFor(report);
  const canSubmit = canEditResults && enteredCount > 0 && !isSaving && !isFinalizing;
  const canSign = can('REPORTS:FINALIZE');

  useEntryShortcuts({
    onSave: canSubmit ? onSaveDraft : undefined,
    onSign: canSubmit && canSign ? onFinalize : undefined,
  });

  return (
    <div className="flex flex-col h-full bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="p-3.5 bg-muted/40 border-b border-border flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-sm text-foreground">
          <FileCheck2 className="w-4 h-4 text-primary" />
          Results
        </h2>
        <p className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
          <Keyboard className="w-3.5 h-3.5" />
          Enter: next test
        </p>
      </div>

      <div className="p-4 space-y-6 overflow-y-auto flex-1">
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
        onSaveDraft={onSaveDraft}
        onFinalize={onFinalize}
        isSaving={isSaving}
        isFinalizing={isFinalizing}
      />
    </div>
  );
}
