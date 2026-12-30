'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { askedOnceSince } from '@/lib/asked-once';
import type { PageRequest } from '@/lib/page';
import { reportsQueryKeys } from '../reports.query-keys';
import type { ReportFilter, ReportListPage } from './list-reports.interface';
import { listReports } from './list-reports.service';

const SHORTEST_WAIT_MS = 30_000;
const LONGEST_WAIT_MS = 5 * 60_000;

/**
 * Live events refresh the list when someone changes a report. A report becoming late sends no event, so the list is
 * also asked for when the next one is due.
 */
function msUntilNextDue(page: ReportListPage | undefined): number {
  const now = Date.now();
  const waits = (page?.data ?? []).map(({ dueAt }) => (dueAt ? Date.parse(dueAt) - now : 0)).filter((wait) => wait > 0);
  return Math.max(SHORTEST_WAIT_MS, Math.min(LONGEST_WAIT_MS, ...waits));
}

/** `openedAt`: ask once for a screen that was opened then, instead of again after every change in the lab. */
export const useListReports = (filter: ReportFilter, page: PageRequest, openedAt?: number) =>
  useQuery({
    queryKey: reportsQueryKeys.list(filter, page),
    queryFn: () => listReports(filter, page),
    enabled: askedOnceSince(openedAt),
    placeholderData: keepPreviousData,
    refetchInterval: ({ state }) => msUntilNextDue(state.data),
  });
