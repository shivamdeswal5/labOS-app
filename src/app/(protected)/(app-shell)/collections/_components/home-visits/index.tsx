'use client';

import { useQueryClient } from '@tanstack/react-query';
import { RecordHero, RecordSheet, SplitPage } from '@/components/layout/split-page';
import { RecordSkeleton, SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { PageHero } from '@/components/layout/page-hero';
import { WorkSheet } from '@/components/layout/work-sheet';
import { QueryErrorState } from '@/components/shared';
import { LoadErrors } from '@/components/shared/load-errors';
import type { CollectionRequest, VisitDay } from '@/features/collections/collections.interface';
import { collectionsQueryKeys } from '@/features/collections/collections.query-keys';
import { useGetCollection } from '@/features/collections/get-collection/use-get-collection';
import { useListCollections } from '@/features/collections/list-collections/use-list-collections';
import { useListPanels } from '@/features/panels/list-panels/use-list-panels';
import { useOpenedRecord } from '@/hooks/use-opened-record';
import { useRBAC } from '@/hooks/use-rbac';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { groupVisits } from '../../visits.formatter';
import { BookVisitDrawer } from '../book-visit-drawer';
import { tabFor } from '../book-visit-drawer/book-visit-drawer.formatter';
import { VisitList } from '../visit-list';
import { VisitRecord } from '../visit-record';

/** More than a small lab visits in a day, so the list needs no pages. */
const WHOLE_DAY = { page: 1, limit: 100 };
const DAYS: VisitDay[] = ['TODAY', 'TOMORROW', 'LATER'];

/** The day, the search and the opened visit live in the URL. */
export function HomeVisits() {
  const { can } = useRBAC();
  const queryClient = useQueryClient();
  const { getParam, setParams } = useURLState();
  const { openedId, openRecord, closeRecord } = useOpenedRecord('booking');
  const [searchText, setSearchText, urlSearch] = useSearchParam();
  const search = urlSearch.trim();
  const day = DAYS.find((option) => option === getParam('day')) ?? 'TODAY';

  const { data: page, isLoading, error, refetch, isFetching, isPlaceholderData } = useListCollections({ search: search || undefined, day }, WHOLE_DAY);
  const { data: panels = [], isLoading: arePanelsLoading, error: panelsError } = useListPanels();
  const listedVisit = page?.data.find(({ id }) => id === openedId);
  // Asked for on its own only when the list does not have it, for example from a notice about another day.
  const visitQuery = useGetCollection(isLoading || listedVisit ? null : openedId);

  if (isLoading || arePanelsLoading) return <SplitPageSkeleton onRetry={refetch} isRecordOpen={openedId !== null} />;
  if (!page) {
    return (
      <>
        <PageHero>
          <h1 className="text-[36px] leading-tight font-medium tracking-tight">Home visits</h1>
        </PageHero>
        <WorkSheet className="p-4 sm:p-6">
          <QueryErrorState title="The visits could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        </WorkSheet>
      </>
    );
  }

  const firstVisit = groupVisits(page.data)[0]?.visits[0];
  const shownVisit = openedId ? (listedVisit ?? visitQuery.data) : firstVisit;
  const openVisit = (visit: CollectionRequest, otherParams?: Record<string, string | null>) => {
    // It then stays open when the list moves on to another day.
    queryClient.setQueryData(collectionsQueryKeys.detail(visit.id), visit);
    openRecord(visit.id, otherParams);
  };

  return (
    <>
      <SplitPage
        isRecordOpen={openedId !== null}
        list={
          <VisitList
            page={page}
            isStale={isPlaceholderData}
            day={day}
            onDayChange={(next) => setParams({ day: next === 'TODAY' ? null : next, booking: null })}
            searchText={searchText}
            onSearchChange={setSearchText}
            search={search}
            selectedId={shownVisit?.id}
            onOpen={openVisit}
          />
        }
        record={
          shownVisit ? (
            <VisitRecord key={shownVisit.id} visit={shownVisit} panels={panels} onBack={closeRecord} />
          ) : visitQuery.isLoading ? (
            <RecordSkeleton />
          ) : (
            <>
              <RecordHero>
                <h1 className="py-6 text-[44px] leading-[1.05] font-medium tracking-[-0.03em]">{visitQuery.error ? 'Home visit' : 'Nothing to show'}</h1>
              </RecordHero>
              <RecordSheet>
                {visitQuery.error ? (
                  <QueryErrorState
                    title="The visit could not be loaded"
                    error={visitQuery.error}
                    onRetry={visitQuery.refetch}
                    isRetrying={visitQuery.isFetching}
                  />
                ) : (
                  <p className="text-muted-foreground">Book a visit, or look at another day.</p>
                )}
              </RecordSheet>
            </>
          )
        }
      />
      <LoadErrors errors={[error, panelsError]} />
      {getParam('new') === 'visit' && can('COLLECTIONS:DISPATCH') && (
        <BookVisitDrawer
          panels={panels.filter(({ isOffered }) => isOffered)}
          onClose={() => setParams({ new: null })}
          onBooked={(visit) => openVisit(visit, { new: null, search: null, day: tabFor(visit.preferredDate) })}
        />
      )}
    </>
  );
}
