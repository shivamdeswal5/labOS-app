'use client';

import { PageHero } from '@/components/layout/page-hero';
import { RecordHero, RecordSheet, SplitPage } from '@/components/layout/split-page';
import { SplitPageSkeleton } from '@/components/layout/split-page/split-page-skeleton';
import { WorkSheet } from '@/components/layout/work-sheet';
import { QueryErrorState } from '@/components/shared';
import { useListDoctors } from '@/features/referrals/list-doctors/use-list-doctors';
import { useOpenedRecord } from '@/hooks/use-opened-record';
import { useRBAC } from '@/hooks/use-rbac';
import { useSearchParam } from '@/hooks/use-search-param';
import { useURLState } from '@/hooks/use-url-state';
import { groupDoctors, searchDoctors } from '../../doctors.formatter';
import { DoctorDrawer } from '../doctor-drawer';
import { DoctorList } from '../doctor-list';
import { DoctorRecord } from '../doctor-record';

/** The search and the opened doctor live in the URL. The whole list is loaded, so searching asks for nothing. */
export function Doctors() {
  const { can } = useRBAC();
  const { getParam, setParams } = useURLState();
  const { openedId, openRecord, closeRecord } = useOpenedRecord('doctor');
  const [searchText, setSearchText] = useSearchParam();
  const { data: doctors, isLoading, error, refetch, isFetching } = useListDoctors();

  if (isLoading) return <SplitPageSkeleton onRetry={refetch} isRecordOpen={openedId !== null} />;
  if (!doctors) {
    return (
      <>
        <PageHero>
          <h1 className="text-[36px] leading-tight font-medium tracking-tight">Doctors</h1>
        </PageHero>
        <WorkSheet className="p-4 sm:p-6">
          <QueryErrorState title="The doctors could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        </WorkSheet>
      </>
    );
  }

  const groups = groupDoctors(searchDoctors(doctors, searchText));
  const shownDoctor = openedId ? doctors.find(({ id }) => id === openedId) : groups[0]?.doctors[0];

  return (
    <>
      <SplitPage
        isRecordOpen={openedId !== null}
        list={
          <DoctorList
            groups={groups}
            doctors={doctors}
            searchText={searchText}
            onSearchChange={setSearchText}
            selectedId={shownDoctor?.id}
            onOpen={openRecord}
          />
        }
        record={
          shownDoctor ? (
            <DoctorRecord key={shownDoctor.id} doctor={shownDoctor} doctors={doctors} onOpenDoctor={openRecord} onBack={closeRecord} />
          ) : (
            <>
              <RecordHero>
                <h1 className="py-6 text-[44px] leading-[1.05] font-medium tracking-[-0.03em]">Nobody to show</h1>
              </RecordHero>
              <RecordSheet>
                <p className="text-muted-foreground">
                  {doctors.length === 0 ? 'Add the doctors who send you patients. You then see whom to phone and whose reports are waiting.' : 'Choose a doctor from the list.'}
                </p>
              </RecordSheet>
            </>
          )
        }
      />
      {getParam('new') === 'doctor' && can('DOCTORS:EDIT') && (
        <DoctorDrawer
          doctors={doctors}
          onClose={() => setParams({ new: null })}
          onSaved={(doctor) => openRecord(doctor.id, { new: null, search: null })}
          onOpenDoctor={(id) => openRecord(id, { new: null, search: null })}
        />
      )}
    </>
  );
}
