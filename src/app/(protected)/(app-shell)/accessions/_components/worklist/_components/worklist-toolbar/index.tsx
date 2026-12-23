import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import type { WorklistFilter } from '../../filter-reports';

interface WorklistToolbarProps {
  filter: WorklistFilter;
  counts: { all: number; draft: number; signed: number; abnormal: number };
  onSearchChange: (text: string) => void;
  onStatusChange: (status: WorklistFilter['status']) => void;
  onAbnormalToggle: () => void;
  onReset: () => void;
}

export function WorklistToolbar({ filter, counts, onSearchChange, onStatusChange, onAbnormalToggle, onReset }: WorklistToolbarProps) {
  const isFiltered = filter.search.trim() !== '' || filter.status !== 'ALL' || filter.isAbnormalOnly;

  return (
    <div className="flex flex-col gap-3 p-4 bg-card rounded-xl border border-border shadow-sm">
      <SearchInput
        label="Search samples"
        value={filter.search}
        onChange={onSearchChange}
        placeholder="Search by patient, sample number, phone, patient number or test"
      />
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedTabs
          label="Report status"
          tabs={[
            { value: 'ALL', label: 'All', count: counts.all },
            { value: 'DRAFT', label: 'Not signed', count: counts.draft },
            { value: 'FINALIZED', label: 'Signed', count: counts.signed },
          ]}
          value={filter.status}
          onChange={onStatusChange}
        />
        <Button
          type="button"
          size="sm"
          variant={filter.isAbnormalOnly ? 'destructive' : 'outline'}
          aria-pressed={filter.isAbnormalOnly}
          onClick={onAbnormalToggle}
        >
          Abnormal only ({counts.abnormal})
        </Button>
        {isFiltered && (
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
