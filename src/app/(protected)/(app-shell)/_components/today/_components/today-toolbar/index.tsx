import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs, type SegmentedTab } from '@/components/ui/segmented-tabs';
import { cn } from '@/lib/utils';
import type { TodayTab } from '../../today.interface';

interface TodayToolbarProps {
  tabs: SegmentedTab<TodayTab>[];
  tab: TodayTab;
  onTabChange: (tab: TodayTab) => void;
  search: string;
  onSearchChange: (text: string) => void;
  isAbnormalOnly: boolean;
  onAbnormalToggle: () => void;
}

/** Stays at the top while the list scrolls. */
export function TodayToolbar({ tabs, tab, onTabChange, search, onSearchChange, isAbnormalOnly, onAbnormalToggle }: TodayToolbarProps) {
  return (
    <div className="sticky top-0 z-10 sm:top-18 flex flex-wrap items-center gap-2.5 rounded-t-3xl bg-card p-3 sm:gap-3 sm:px-6 sm:py-4">
      <SegmentedTabs label="Which reports" tabs={tabs} value={tab} onChange={onTabChange} className="w-full sm:w-fit" />
      {/* On a phone the search button in the top bar opens a search; its words then stand here. */}
      <SearchInput
        label="Search reports"
        value={search}
        onChange={onSearchChange}
        placeholder="Name, phone, report number, test or doctor"
        className={cn('min-w-60 flex-1', !search && 'hidden sm:block')}
      />
      <Button
        type="button"
        variant="outline"
        aria-pressed={isAbnormalOnly}
        onClick={onAbnormalToggle}
        className={cn('aria-pressed:bg-caution-wash aria-pressed:text-caution', !isAbnormalOnly && 'hidden sm:inline-flex')}
      >
        Abnormal only
      </Button>
    </div>
  );
}
