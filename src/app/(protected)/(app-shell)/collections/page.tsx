'use client';

import { Suspense, useState } from 'react';
import { ArrowLeft, Plus, Truck } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { EmptyState, PageHeader, QueryErrorState, TableSkeleton } from '@/components/shared';
import { Notice, type NoticeMessage } from '@/components/shared/notice';
import { RoleGate } from '@/components/shared/role-gate';
import { Button } from '@/components/ui/button';
import { useListCollections } from '@/features/collections/list-collections/use-list-collections';
import { useRBAC } from '@/hooks/use-rbac';
import { useURLState } from '@/hooks/use-url-state';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { cn } from '@/lib/utils';
import { BookingList } from './_components/booking-list';
import { BookingPanel } from './_components/booking-panel';
import { BookingSummary } from './_components/booking-summary';
import { NewBookingModal } from './_components/new-booking-modal';

/** The chosen booking lives in the URL. On phones the list and the booking take turns on the screen. */
function Collections() {
  const { can } = useRBAC();
  const { getParam, setParams } = useURLState();
  const { data: collections = [], isLoading, error, refetch, isFetching } = useListCollections();
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const canDispatch = can('COLLECTIONS:DISPATCH');
  const openedBooking = collections.find((collection) => collection.id === getParam('booking'));
  const shownBooking = openedBooking ?? collections[0];

  const newBookingButton = canDispatch && (
    <Button type="button" onClick={() => setIsNewBookingOpen(true)} className="gap-1.5 text-xs">
      <Plus className="w-4 h-4" />
      New booking
    </Button>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Home Collections"
        subtitle="Book home visits, choose who goes, and check samples in at the lab"
        icon={<Truck className="w-4 h-4" />}
        breadcrumbs={[{ label: 'Home Collections' }]}
        actions={newBookingButton}
      />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />

      {error && <QueryErrorState title="The bookings could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {isLoading && <TableSkeleton columns={5} />}
      {!isLoading && !error && collections.length === 0 && (
        <EmptyState
          icon={Truck}
          title="No home collections yet"
          description="Bookings appear here, from the first call to the sample reaching the lab."
          action={newBookingButton}
        />
      )}

      {shownBooking && (
        <>
          <BookingSummary collections={collections} />
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className={cn('xl:col-span-7 2xl:col-span-8 xl:block', openedBooking && 'hidden')}>
              <BookingList collections={collections} selectedId={shownBooking.id} onSelect={(id) => setParams({ booking: id })} />
            </div>
            <div className={cn('xl:col-span-5 2xl:col-span-4 xl:block xl:sticky xl:top-18 space-y-3', !openedBooking && 'hidden')}>
              <Button type="button" variant="ghost" onClick={() => setParams({ booking: null })} className="xl:hidden gap-1.5 text-xs">
                <ArrowLeft className="w-4 h-4" />
                All bookings
              </Button>
              <BookingPanel key={shownBooking.id} collection={shownBooking} />
            </div>
          </div>
        </>
      )}

      {isNewBookingOpen && (
        <NewBookingModal
          onClose={() => setIsNewBookingOpen(false)}
          onBooked={(booking) => {
            setIsNewBookingOpen(false);
            setNotice({ tone: 'success', text: `Booking ${booking.requestNumber} is saved.` });
            setParams({ booking: booking.id });
          }}
        />
      )}
    </div>
  );
}

export default function CollectionsPage() {
  return (
    <PageContainer variant="full-bleed">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/collections']} showDeniedView>
        <Suspense>
          <Collections />
        </Suspense>
      </RoleGate>
    </PageContainer>
  );
}
