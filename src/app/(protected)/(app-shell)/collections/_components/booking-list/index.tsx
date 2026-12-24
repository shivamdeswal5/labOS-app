'use client';

import { TablePagination } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import type { CollectionRequest, CollectionStatus } from '@/features/collections/collections.interface';
import { useSearchParam } from '@/hooks/use-search-param';
import { useTablePage } from '@/hooks/use-table-page';
import { useURLState } from '@/hooks/use-url-state';
import { COLLECTION_STATUS_LABELS } from '@/lib/collection-labels';
import { filterBookings } from './filter-bookings';
import { BookingCard } from './_components/booking-card';
import { BookingTable } from './_components/booking-table';

interface BookingListProps {
  collections: CollectionRequest[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const STATUSES = Object.keys(COLLECTION_STATUS_LABELS) as CollectionStatus[];

export function BookingList({ collections, selectedId, onSelect }: BookingListProps) {
  const { getParam, setParams } = useURLState();
  const [search, setSearch] = useSearchParam();
  const status = STATUSES.find((candidate) => candidate === getParam('status')) ?? 'ALL';
  const isFastingOnly = getParam('fasting') === 'true';

  const matchingBookings = filterBookings(collections, { search, status, isFastingOnly });
  const visibleBookings = useTablePage(matchingBookings);
  const statusTabs = [
    { value: 'ALL' as const, label: 'All', count: collections.length },
    ...STATUSES.map((value) => ({
      value,
      label: COLLECTION_STATUS_LABELS[value],
      count: collections.filter((collection) => collection.status === value).length,
    })),
  ];

  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-sheet">
      <div className="p-3 space-y-3 border-b border-border">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            label="Search bookings"
            placeholder="Search by patient, phone, address or booking number"
            className="flex-1 min-w-56"
          />
          <Button
            type="button"
            variant="outline"
            aria-pressed={isFastingOnly}
            onClick={() => setParams({ fasting: isFastingOnly ? null : true, page: null })}
            className="aria-pressed:bg-chosen aria-pressed:text-chosen-foreground"
          >
            Fasting only
          </Button>
        </div>
        <SegmentedTabs
          label="Booking status"
          tabs={statusTabs}
          value={status}
          onChange={(next) => setParams({ status: next === 'ALL' ? null : next, page: null })}
        />
      </div>

      {matchingBookings.length === 0 ? (
        <p className="p-10 text-center text-sm text-muted-foreground">No booking matches your search.</p>
      ) : (
        <>
          <div className="hidden md:block">
            <BookingTable collections={visibleBookings} selectedId={selectedId} onSelect={onSelect} />
          </div>
          <ul className="md:hidden divide-y divide-border">
            {visibleBookings.map((booking) => (
              <li key={booking.id}>
                <BookingCard booking={booking} onSelect={onSelect} />
              </li>
            ))}
          </ul>
          <TablePagination totalCount={matchingBookings.length} />
        </>
      )}
    </div>
  );
}
