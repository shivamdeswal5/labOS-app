import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ListHeading, ListRow, SplitList } from '@/components/layout/split-page';
import { CutText } from '@/components/shared/cut-text';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import type { CollectionRequest, VisitDay } from '@/features/collections/collections.interface';
import type { CollectionListPage } from '@/features/collections/list-collections/list-collections.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { formatDayMonth } from '@/lib/formatters';
import { formatVisitStart } from '@/lib/visit-time';
import { cn } from '@/lib/utils';
import { describePersonShort, groupVisits, isBeforeSamples } from '../../visits.formatter';

interface VisitListProps {
  page: CollectionListPage;
  isStale: boolean;
  day: VisitDay;
  onDayChange: (day: VisitDay) => void;
  searchText: string;
  onSearchChange: (text: string) => void;
  /** What the list was searched for. */
  search: string;
  selectedId?: string;
  onOpen: (visit: CollectionRequest) => void;
}

const DAY_LABELS: Record<VisitDay, string> = { TODAY: 'Today', TOMORROW: 'Tomorrow', LATER: 'Later' };
const LEFT_WORDS: Record<VisitDay, string> = { TODAY: 'left today', TOMORROW: 'tomorrow', LATER: 'later' };
const DAYS = Object.keys(DAY_LABELS) as VisitDay[];

export function VisitList({ page, isStale, day, onDayChange, searchText, onSearchChange, search, selectedId, onOpen }: VisitListProps) {
  const { can } = useRBAC();
  const { data: visits, countByDay } = page;
  const leftCount = visits.filter(isBeforeSamples).length;
  const days = DAYS.filter((option) => option !== 'LATER' || countByDay.LATER > 0 || day === 'LATER');

  return (
    <SplitList
      label="Visits"
      phoneHead={
        <>
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-semibold">Home visits</h1>
            {can('COLLECTIONS:DISPATCH') && (
              <Button asChild variant="mint">
                <Link href="/collections?new=visit">
                  <Plus className="size-4.5" />
                  Book
                </Link>
              </Button>
            )}
          </div>
          <p className="mt-1 flex items-baseline gap-3">
            <span className="text-[44px] leading-none font-medium tracking-[-0.045em]">{leftCount}</span>
            <span className="text-xl font-medium tracking-tight">
              {leftCount === 1 ? 'visit' : 'visits'} {search ? 'found' : LEFT_WORDS[day]}
            </span>
          </p>
        </>
      }
      toolbar={
        <>
          <SearchInput value={searchText} onChange={onSearchChange} label="Search visits" placeholder="Name, phone or area" className="hidden sm:block" />
          {!search && (
            <SegmentedTabs
              label="Day"
              tabs={days.map((value) => ({ value, label: DAY_LABELS[value], count: countByDay[value] }))}
              value={day}
              onChange={onDayChange}
              className="w-full"
            />
          )}
        </>
      }
    >
      <div aria-busy={isStale} className="aria-busy:opacity-50">
        {groupVisits(visits).map(({ title, isUrgent, visits: groupedVisits }) => (
          <section key={title} className="pb-2">
            <ListHeading className={cn(isUrgent && 'text-caution')}>{title}</ListHeading>
            {groupedVisits.map((visit) => (
              <VisitRow
                key={visit.id}
                visit={visit}
                isDateShown={search !== '' || day === 'LATER'}
                isCurrent={visit.id === selectedId}
                onOpen={() => onOpen(visit)}
              />
            ))}
          </section>
        ))}
        {visits.length === 0 && (
          <div className="px-5 py-8 text-center">
            <p className="font-semibold">{search ? 'No visit found' : `No visit ${day === 'TODAY' ? 'today' : LEFT_WORDS[day]}`}</p>
            <p className="mt-1 text-muted-foreground">
              {search ? 'Try the phone number, or a part of the address.' : 'A visit appears here once it is booked.'}
            </p>
          </div>
        )}
      </div>
    </SplitList>
  );
}

interface VisitRowProps {
  visit: CollectionRequest;
  isDateShown: boolean;
  isCurrent: boolean;
  onOpen: () => void;
}

function VisitRow({ visit, isDateShown, isCurrent, onOpen }: VisitRowProps) {
  const { status } = visit;
  return (
    <ListRow isCurrent={isCurrent} onOpen={onOpen} className="grid grid-cols-[64px_minmax(0,1fr)] items-baseline gap-3">
      <span className="text-base font-semibold whitespace-nowrap">
        {formatVisitStart(visit.timeSlot)}
        {isDateShown && <span className="block text-sm font-normal text-muted-foreground">{formatDayMonth(visit.preferredDate)}</span>}
      </span>
      <span className="min-w-0">
        <span className="block text-base leading-snug font-semibold wrap-anywhere">{visit.patientName}</span>
        <CutText className="text-sm text-muted-foreground">{visit.address}</CutText>
        {['ASSIGNED', 'IN_TRANSIT', 'SAMPLE_COLLECTED'].includes(status) && (
          <span className={cn('mt-0.5 block text-sm', status === 'IN_TRANSIT' ? 'font-semibold text-primary' : 'text-muted-foreground')}>
            {describePersonShort(visit)}
          </span>
        )}
      </span>
    </ListRow>
  );
}
