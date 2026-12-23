'use client';
'use no memo';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { useEnterResults } from '@/features/reports/enter-results/use-enter-results';
import { useFinalizeReport } from '@/features/reports/finalize-report/use-finalize-report';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { cn } from '@/lib/utils';
import { testsWithoutResult, toEnterResultsRequest, toFormValues, type ResultEntryValues } from './result-entry-workspace.formatter';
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
  const enterResults = useEnterResults(report.id);
  const finalizeReport = useFinalizeReport(report.id);

  const { control, getValues, setValue } = useForm<ResultEntryValues>({ defaultValues: toFormValues(report) });
  const results = useWatch({ control, name: 'results' });
  const remarks = useWatch({ control, name: 'remarks' });

  const [view, setView] = useState<'form' | 'preview'>('form');
  const [notice, setNotice] = useState<EntryNoticeContent | null>(null);
  const [isFinalizeOpen, setIsFinalizeOpen] = useState(false);

  const showError = (title: string, error: unknown) =>
    setNotice({ type: 'error', text: `${title}: ${error instanceof Error ? error.message : 'please try again.'}` });

  const saveDraft = async () => {
    try {
      await enterResults.mutateAsync(toEnterResultsRequest(getValues()));
      setNotice({ type: 'success', text: 'Results saved as a draft.' });
    } catch (error) {
      showError('The results were not saved', error);
    }
  };

  /** Saves what is on the screen first, so what is signed is always what the signer sees. */
  const signReport = async () => {
    setIsFinalizeOpen(false);
    try {
      await enterResults.mutateAsync(toEnterResultsRequest(getValues()));
      await finalizeReport.mutateAsync();
      router.push(`/reports/${report.id}/preview`);
    } catch (error) {
      showError('The report was not signed', error);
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

      <div role="tablist" className="flex lg:hidden p-1 bg-muted rounded-lg border border-border">
        {VIEWS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={view === value}
            onClick={() => setView(value)}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-md transition-colors',
              view === value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div
          className={cn(
            'col-span-12 lg:col-span-7 lg:flex flex-col lg:overflow-y-auto lg:max-h-[calc(100vh-14rem)] pr-1',
            view === 'form' ? 'flex' : 'hidden',
          )}
        >
          <ResultEntryForm
            report={report}
            values={results}
            remarks={remarks}
            onValueChange={(parameterId, value) => setValue(`results.${parameterId}`, value, { shouldDirty: true })}
            onRemarksChange={(text) => setValue('remarks', text, { shouldDirty: true })}
            onSaveDraft={saveDraft}
            onFinalize={() => setIsFinalizeOpen(true)}
            isSaving={enterResults.isPending}
            isFinalizing={finalizeReport.isPending}
          />
        </div>
        <div
          className={cn(
            'col-span-12 lg:col-span-5 lg:flex flex-col lg:overflow-y-auto lg:max-h-[calc(100vh-14rem)] pl-1',
            view === 'preview' ? 'flex' : 'hidden',
          )}
        >
          <LiveReportPreview report={report} results={results} remarks={remarks} />
        </div>
      </div>
    </div>
  );
}
