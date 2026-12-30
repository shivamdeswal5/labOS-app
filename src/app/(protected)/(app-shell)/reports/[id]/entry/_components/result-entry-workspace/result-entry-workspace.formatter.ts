import type { EnterResultsRequest } from '@/features/reports/enter-results/enter-results.interface';
import type { DetailedReport } from '@/features/reports/reports.interface';

export interface ResultEntryValues {
  /** Typed result by parameter id. */
  results: Record<string, string>;
  remarks: string;
}

export const toFormValues = ({ values, remarks }: Pick<DetailedReport, 'remarks'> & EnterResultsRequest): ResultEntryValues => ({
  results: Object.fromEntries(values.map((value) => [value.parameterId, value.value])),
  remarks: remarks ?? '',
});

/** Empty boxes are left out: the backend replaces all saved results, so clearing a box removes its result. */
export const toEnterResultsRequest = ({ results, remarks }: ResultEntryValues): EnterResultsRequest => ({
  values: Object.entries(results)
    .map(([parameterId, value]) => ({ parameterId, value: (value ?? '').trim() }))
    .filter(({ value }) => value.length > 0),
  remarks: remarks.trim() || null,
});
