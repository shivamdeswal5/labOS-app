import type { QueryClient } from '@tanstack/react-query';
import type { DetailedReport, ReportWithDetails } from './reports.interface';
import { reportsQueryKeys } from './reports.query-keys';

/**
 * Puts a just-saved report on screen without asking for it again. The answer to a save leaves out the bill, the doctor
 * and the tests of other labs, which a save never changes, so those stay as they were.
 */
export function keepSavedReport(queryClient: QueryClient, saved: DetailedReport) {
  queryClient.setQueryData<ReportWithDetails>(reportsQueryKeys.detail(saved.id), (current) =>
    current && { ...current, ...saved, invoice: current.invoice, refByDoctor: current.refByDoctor },
  );
  return queryClient.invalidateQueries({ queryKey: reportsQueryKeys.lists() });
}
