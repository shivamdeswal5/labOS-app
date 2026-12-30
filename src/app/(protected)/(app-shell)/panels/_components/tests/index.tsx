'use client';

import { useState } from 'react';
import { PageHero } from '@/components/layout/page-hero';
import { RecordHero, RecordSheet, SplitPage } from '@/components/layout/split-page';
import { SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { WorkSheet } from '@/components/layout/work-sheet';
import { QueryErrorState } from '@/components/shared';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useListPanels } from '@/features/panels/list-panels/use-list-panels';
import { useListOutsourcedTests } from '@/features/referrals/list-outsourced-tests/use-list-outsourced-tests';
import { useNow } from '@/hooks/use-now';
import { useOpenedRecord } from '@/hooks/use-opened-record';
import { useRBAC } from '@/hooks/use-rbac';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { groupTests } from '../../tests.formatter';
import { NewSendOutDrawer } from '../new-send-out-drawer';
import { SendOutList } from '../send-out-list';
import { SendOutRecord } from '../send-out-record';
import { TestDrawer } from '../test-drawer';
import { TestList } from '../test-list';
import { TestRecord } from '../test-record';

const SENT_AT_ONCE = 100;

/** The lab's own tests, and those another lab does for it. What is shown, searched and opened lives in the URL. */
export function Tests() {
  const { can } = useRBAC();
  const now = useNow();
  const { getParam, setParams } = useURLState();
  const isSentOut = getParam('show') === 'sent';
  const openedTest = useOpenedRecord('test');
  const openedSendOut = useOpenedRecord('sent');
  const [searchText, setSearchText, urlSearch] = useSearchParam();
  const [sentLimit, setSentLimit] = useState(SENT_AT_ONCE);

  const { data: tests, isLoading, error, refetch, isFetching } = useListPanels();
  const sentFilter = { search: (isSentOut && urlSearch.trim()) || undefined };
  const sentQuery = useListOutsourcedTests(sentFilter, { page: 1, limit: sentLimit });
  const { countByStatus, data: sendOuts = [] } = sentQuery.data ?? {};

  if (isLoading) return <SplitPageSkeleton onRetry={refetch} isRecordOpen={openedTest.openedId !== null || openedSendOut.openedId !== null} />;
  if (!tests) {
    return (
      <>
        <PageHero>
          <h1 className="text-[36px] leading-tight font-medium tracking-tight">Tests</h1>
        </PageHero>
        <WorkSheet className="p-4 sm:p-6">
          <QueryErrorState title="The tests could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        </WorkSheet>
      </>
    );
  }

  const openCount = countByStatus && countByStatus.PENDING + countByStatus.SENT;
  const toolbar = (
    <>
      <SearchInput
        value={searchText}
        onChange={setSearchText}
        label={isSentOut ? 'Search tests sent out' : 'Search tests'}
        placeholder={isSentOut ? 'Patient, test or lab' : 'Name of the test'}
      />
      <SegmentedTabs
        label="Show"
        tabs={[
          { value: 'own', label: 'Our tests' },
          { value: 'sent', label: 'Sent out', count: openCount },
        ]}
        value={isSentOut ? 'sent' : 'own'}
        onChange={(next) => setParams({ show: next === 'sent' ? 'sent' : null, search: null, test: null, sent: null })}
        className="w-full"
      />
    </>
  );

  const shownTest = openedTest.openedId ? tests.find(({ id }) => id === openedTest.openedId) : groupTests(tests, searchText)[0]?.tests[0];
  const shownSendOut = openedSendOut.openedId ? sendOuts.find(({ id }) => id === openedSendOut.openedId) : sendOuts[0];
  const nothingShown = (
    <>
      <RecordHero>
        <h1 className="py-6 text-[44px] leading-[1.05] font-medium tracking-[-0.03em]">Nothing to show</h1>
      </RecordHero>
      <RecordSheet>
        <p className="text-muted-foreground">
          {isSentOut ? 'When another lab does a test for you, you see here how long it has been away.' : 'Choose a test from the list.'}
        </p>
      </RecordSheet>
    </>
  );

  return (
    <>
      {isSentOut ? (
        <SplitPage
          isRecordOpen={openedSendOut.openedId !== null}
          list={
            <SendOutList
              query={sentQuery}
              filter={sentFilter}
              now={now}
              toolbar={toolbar}
              selectedId={shownSendOut?.id}
              onOpen={openedSendOut.openRecord}
              onShowMore={() => setSentLimit(sentLimit + SENT_AT_ONCE)}
            />
          }
          record={shownSendOut ? <SendOutRecord key={shownSendOut.id} sendOut={shownSendOut} now={now} onBack={openedSendOut.closeRecord} /> : nothingShown}
        />
      ) : (
        <SplitPage
          isRecordOpen={openedTest.openedId !== null}
          list={<TestList tests={tests} searchText={searchText} toolbar={toolbar} selectedId={shownTest?.id} onOpen={openedTest.openRecord} />}
          record={shownTest ? <TestRecord key={shownTest.id} test={shownTest} tests={tests} onBack={openedTest.closeRecord} /> : nothingShown}
        />
      )}
      {getParam('new') === 'test' && can('SETTINGS:TEST_CATALOG') && (
        <TestDrawer
          tests={tests}
          onClose={() => setParams({ new: null })}
          onSaved={(testId) => openedTest.openRecord(testId, { new: null, search: null, show: null, sent: null })}
        />
      )}
      {getParam('new') === 'sent' && can('REFERRALS:DISPATCH_OUTSOURCED') && (
        <NewSendOutDrawer onClose={() => setParams({ new: null })} onSaved={({ id }) => openedSendOut.openRecord(id, { new: null, search: null })} />
      )}
    </>
  );
}
