import { useEffect, useEffectEvent, useRef } from 'react';
import { useEnterResults } from '@/features/reports/enter-results/use-enter-results';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { rulesFor } from '@/lib/report-status';
import { useUnsavedResults } from '@/providers/unsaved-results-provider';
import { toEnterResultsRequest, toFormValues, type ResultEntryValues } from './result-entry-workspace.formatter';

export interface SaveState {
  isSaving: boolean;
  /** Why the last save failed. */
  error: string | null;
}

/** Saves the draft by itself: when a field is left, and when the page is left. It never signs. */
export function useSaveResults(report: DetailedReport, getValues: () => ResultEntryValues) {
  const { mutateAsync: enterResults } = useEnterResults(report.id);
  const { unsaved, keep, forget } = useUnsavedResults();
  const waiting = unsaved[report.id];

  /** What the backend has, or is being sent now, as text. Null after a failed save, so the next try sends it again. */
  const sentText = useRef<string | null>(
    waiting?.error ? null : JSON.stringify(waiting?.request ?? toEnterResultsRequest(toFormValues(report))),
  );
  const hasChanges = () => rulesFor(report).canEditResults && JSON.stringify(toEnterResultsRequest(getValues())) !== sentText.current;

  const saveAll = async () => {
    const request = toEnterResultsRequest(getValues());
    const text = JSON.stringify(request);
    const draft = { reportNumber: report.reportNumber, request };
    sentText.current = text;
    keep(report.id, { ...draft, error: null });
    try {
      await enterResults(request);
      forget(report.id, request);
    } catch (error) {
      // A newer save may already be on its way; then this answer no longer matters.
      if (sentText.current === text) {
        sentText.current = null;
        keep(report.id, { ...draft, error: error instanceof Error ? error.message : 'please try again.' });
      }
      throw error;
    }
  };

  const saveChanges = () => {
    // The error is shown through `unsaved`.
    if (hasChanges()) saveAll().catch(() => undefined);
  };

  const saveOnLeave = useEffectEvent(saveChanges);
  const warnBeforeClosing = useEffectEvent((event: BeforeUnloadEvent) => {
    if (hasChanges()) event.preventDefault();
  });

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => warnBeforeClosing(event);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      saveOnLeave();
    };
  }, []);

  const state: SaveState = { isSaving: waiting?.error === null, error: waiting?.error ?? null };
  return { saveChanges, saveAll, state };
}
