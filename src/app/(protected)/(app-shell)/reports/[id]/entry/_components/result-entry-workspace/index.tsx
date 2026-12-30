'use client';
'use no memo';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { CriticalCall } from '@/components/shared/critical-call';
import { useFinalizeReport } from '@/features/reports/finalize-report/use-finalize-report';
import { useListPatientReports } from '@/features/reports/list-patient-reports/use-list-patient-reports';
import type { ReportWithDetails } from '@/features/reports/reports.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { groupResults, readResults } from '@/lib/read-results';
import { rulesFor } from '@/lib/report-status';
import { useUnsavedResults } from '@/providers/unsaved-results-provider';
import { EntryActions } from './_components/entry-actions';
import { FinalizeDialog } from './_components/finalize-dialog';
import { RemarksField } from './_components/remarks-field';
import { ResultRows } from './_components/result-rows';
import { SampleDetails } from './_components/sample-details';
import { SampleQueue } from './_components/sample-queue';
import { CriticalBar, SampleBar } from './_components/sample-bar';
import { SampleSummary } from './_components/sample-summary';
import { SignedReport } from './_components/signed-report';
import { findLastResults } from './find-last-results';
import { toFormValues, type ResultEntryValues } from './result-entry-workspace.formatter';
import { useEntryShortcuts } from './use-entry-shortcuts';
import { useOpenSamples } from './use-open-samples';
import { useSaveResults } from './use-save-results';

/** Enough to find the last visit with the same tests. */
const EARLIER_REPORTS = 10;

/** One sample at a time: its tests to fill in, what is outside normal, and signing. The others wait in a row on top. */
export function ResultEntryWorkspace({ report }: { report: ReportWithDetails }) {
  const { can } = useRBAC();
  const [openedAt] = useState(() => Date.now());
  const openSamples = useOpenSamples(report.id, openedAt);
  const earlierReports = useListPatientReports(report.patientId, EARLIER_REPORTS, openedAt);
  const finalizeReport = useFinalizeReport(report.id);

  // Results that did not reach the backend the last time come back into the form.
  const { unsaved } = useUnsavedResults();
  const { control, getValues, setValue } = useForm<ResultEntryValues>({
    defaultValues: toFormValues(unsaved[report.id]?.request ?? report),
  });
  const { saveChanges, saveAll, state: saveState } = useSaveResults(report, getValues);
  const typed = useWatch({ control, name: 'results' });
  const remarks = useWatch({ control, name: 'remarks' });

  const [isFinalizeOpen, setIsFinalizeOpen] = useState(false);
  const [signError, setSignError] = useState<Error | null>(null);

  /** Saves what is on the screen first, so what is signed is always what the signer sees. */
  const signReport = async () => {
    setIsFinalizeOpen(false);
    setSignError(null);
    try {
      await saveAll();
      await finalizeReport.mutateAsync();
      window.scrollTo({ top: 0 });
    } catch (error) {
      setSignError(error as Error);
    }
  };

  const results = readResults({ ...report, values: Object.entries(typed).map(([parameterId, value]) => ({ parameterId, value: value ?? '' })) });
  const groups = groupResults(results);
  const enteredCount = results.length - groups.empty.length;
  const isSignable = enteredCount > 0 && !finalizeReport.isPending;
  const last = earlierReports.data ? findLastResults(report, earlierReports.data.data) : null;

  const canSign = can('REPORTS:FINALIZE');
  useEntryShortcuts({ onSave: saveChanges, onSign: canSign && isSignable ? () => setIsFinalizeOpen(true) : undefined });

  if (rulesFor(report).isSigned) return <SignedReport report={report} next={openSamples.mostUrgent} />;

  return (
    <>
      <FinalizeDialog
        isOpen={isFinalizeOpen}
        onClose={() => setIsFinalizeOpen(false)}
        report={report}
        missingTests={groups.empty.map(({ name }) => name)}
        onConfirm={signReport}
      />
      <SampleQueue samples={openSamples.samples} currentId={report.id} />
      <SampleBar report={report} openSamples={openSamples} />
      {groups.critical.length > 0 && !report.criticalToldAt && <CriticalBar critical={groups.critical} />}

      {/* Left fields are saved, never typed ones: half a number could raise a critical alert. */}
      <div
        onBlur={saveChanges}
        className="relative flex flex-1 flex-col gap-3 sm:-mt-15 sm:gap-5 sm:px-6 sm:pb-6 md:grid md:grid-cols-[minmax(0,1fr)_19.5rem] md:items-start"
      >
        <div className="min-w-0 max-sm:contents sm:rounded-3xl sm:bg-card sm:shadow-sheet">
          <SampleSummary report={report} dueSample={openSamples.current} results={results} groups={groups} />
          <ResultRows report={report} results={results} last={last} onValueChange={(id, value) => setValue(`results.${id}`, value, { shouldDirty: true })} />
          <EntryActions
            enteredCount={enteredCount}
            testCount={results.length}
            nextEmpty={groups.empty[0]}
            onSign={canSign ? () => setIsFinalizeOpen(true) : undefined}
            isSignable={isSignable}
            isSigning={finalizeReport.isPending}
            signError={signError}
            onSave={saveChanges}
            saveState={saveState}
          />
        </div>

        <aside
          aria-label="About this sample"
          className="flex flex-col gap-3 max-sm:mx-3 sm:gap-6 sm:rounded-[20px] sm:bg-card sm:p-5 sm:shadow-sheet md:sticky md:top-21 md:max-h-[calc(100dvh-6.25rem)] md:overflow-y-auto"
        >
          <CriticalCall report={report} />
          <SampleDetails report={report} lastSampledAt={last?.sampledAt} hasLastFailed={earlierReports.isError} />
          <RemarksField report={report} results={results} remarks={remarks} onRemarksChange={(text) => setValue('remarks', text, { shouldDirty: true })} />
        </aside>
      </div>
    </>
  );
}
