'use client';
'use no memo';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { describeFailure } from '@/config/api-error';
import { useFinalizeReport } from '@/features/reports/finalize-report/use-finalize-report';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { cn } from '@/lib/utils';
import { useUnsavedResults } from '@/providers/unsaved-results-provider';
import { testsWithoutResult, toFormValues, type ResultEntryValues } from './result-entry-workspace.formatter';
import { useSaveResults } from './use-save-results';
import { EntryNotice, type EntryNoticeContent } from './_components/entry-notice';
import { FinalizeDialog } from './_components/finalize-dialog';
import { PatientContextBar } from './_components/patient-context-bar';
import { LiveReportPreview } from './_components/live-report-preview';
import { ResultEntryForm } from './_components/result-entry-form';

const VIEWS = [
  { value: 'form', label: 'Results', icon: FileSpreadsheet },
  { value: 'preview', label: 'Preview', icon: FileText },
] as const;

interface ResultEntryWorkspaceProps {
  report: DetailedReport;
}

/** Result entry beside a live preview. On small screens the two are tabs. */
export function ResultEntryWorkspace({ report }: ResultEntryWorkspaceProps) {
  const router = useRouter();
  const finalizeReport = useFinalizeReport(report.id);

  // Results that did not reach the backend the last time come back into the form.
  const { unsaved } = useUnsavedResults();
  const { control, getValues, setValue } = useForm<ResultEntryValues>({
    defaultValues: toFormValues(unsaved[report.id]?.request ?? report),
  });
  const { saveChanges, saveAll, state: saveState } = useSaveResults(report, getValues);
  const results = useWatch({ control, name: 'results' });
  const remarks = useWatch({ control, name: 'remarks' });

  const [view, setView] = useState<'form' | 'preview'>('form');
  const [notice, setNotice] = useState<EntryNoticeContent | null>(null);
  const [isFinalizeOpen, setIsFinalizeOpen] = useState(false);

  /** Saves what is on the screen first, so what is signed is always what the signer sees. */
  const signReport = async () => {
    setIsFinalizeOpen(false);
    try {
      await saveAll();
      await finalizeReport.mutateAsync();
      router.push(`/reports/${report.id}/preview`);
    } catch (error) {
      setNotice({ type: 'error', text: describeFailure('The report was not signed', error as Error) });
    }
  };

  return (
    <div className="space-y-4">
      <FinalizeDialog
        isOpen={isFinalizeOpen}
        onClose={() => setIsFinalizeOpen(false)}
        report={report}
        missingTests={testsWithoutResult(report, results).map(({ name }) => name)}
        onConfirm={signReport}
      />
      <EntryNotice notice={notice} onDismiss={() => setNotice(null)} />
      <PatientContextBar report={report} />

      <SegmentedTabs label="Show" tabs={VIEWS} value={view} onChange={setView} className="w-full lg:hidden" />

      <div className="grid grid-cols-12 items-start gap-5">
        <div
          className={cn(
            'col-span-12 min-w-0 lg:col-span-7 lg:block',
            view !== 'form' && 'hidden',
          )}
        >
          <ResultEntryForm
            report={report}
            values={results}
            remarks={remarks}
            onValueChange={(parameterId, value) => setValue(`results.${parameterId}`, value, { shouldDirty: true })}
            onRemarksChange={(text) => setValue('remarks', text, { shouldDirty: true })}
            onSave={saveChanges}
            saveState={saveState}
            onFinalize={() => setIsFinalizeOpen(true)}
            isFinalizing={finalizeReport.isPending}
          />
        </div>
        <div
          className={cn(
            'col-span-12 min-w-0 lg:sticky lg:top-44 lg:col-span-5 lg:block lg:max-h-[calc(100dvh-12rem)] lg:overflow-y-auto',
            view !== 'preview' && 'hidden',
          )}
        >
          <LiveReportPreview report={report} results={results} remarks={remarks} />
        </div>
      </div>
    </div>
  );
}
