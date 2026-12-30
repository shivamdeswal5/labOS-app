import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import type { ListedReport } from '@/features/reports/reports.interface';

/** The same page as Today asks for, so it is already there when a sample is opened from Today. */
const FIRST_PAGE = { page: 1, limit: 50 };

/** The samples still to finish, soonest due first, and the ones around the open one. */
export function useOpenSamples(reportId: string, openedAt: number) {
  const { data } = useListReports({ status: 'DRAFT' }, FIRST_PAGE, openedAt);
  const samples: ListedReport[] = data?.data ?? [];
  const position = samples.findIndex(({ id }) => id === reportId);
  return {
    samples,
    current: samples[position],
    previous: samples[position - 1],
    next: samples[position + 1],
    /** What to do after this one is signed: the most urgent of the others. */
    mostUrgent: samples.find(({ id }) => id !== reportId),
  };
}
export type OpenSamples = ReturnType<typeof useOpenSamples>;
