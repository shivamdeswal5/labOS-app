'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { EnterResultsRequest } from '@/features/reports/enter-results/enter-results.interface';

export interface UnsavedResults {
  reportNumber: string;
  request: EnterResultsRequest;
  /** Null while the save is on its way. */
  error: string | null;
}

interface UnsavedResultsContextValue {
  /** By report id. */
  unsaved: Record<string, UnsavedResults>;
  keep: (reportId: string, results: UnsavedResults) => void;
  /** Once `request` is saved. Anything newer stays. */
  forget: (reportId: string, request: EnterResultsRequest) => void;
}

const UnsavedResultsContext = createContext<UnsavedResultsContextValue | null>(null);

/**
 * Holds typed results until the backend has them, so leaving the page before a save fails does not lose them.
 * In memory only, for the signed-in pages: patient results are never written to the computer's disk.
 */
export function UnsavedResultsProvider({ children }: { children: ReactNode }) {
  const [unsaved, setUnsaved] = useState<Record<string, UnsavedResults>>({});
  const hasUnsaved = Object.keys(unsaved).length > 0;

  useEffect(() => {
    if (!hasUnsaved) return;
    const warnBeforeClosing = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warnBeforeClosing);
    return () => window.removeEventListener('beforeunload', warnBeforeClosing);
  }, [hasUnsaved]);

  const keep = (reportId: string, results: UnsavedResults) => setUnsaved((current) => ({ ...current, [reportId]: results }));
  const forget = (reportId: string, request: EnterResultsRequest) =>
    setUnsaved((current) => Object.fromEntries(Object.entries(current).filter(([id, kept]) => id !== reportId || kept.request !== request)));

  return <UnsavedResultsContext value={{ unsaved, keep, forget }}>{children}</UnsavedResultsContext>;
}

export function useUnsavedResults(): UnsavedResultsContextValue {
  const context = useContext(UnsavedResultsContext);
  if (!context) throw new Error('useUnsavedResults needs UnsavedResultsProvider');
  return context;
}
