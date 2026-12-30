import { ExportCsvButton } from '@/components/shared/export-csv-button';
import { Button } from '@/components/ui/button';

interface MoneyListFootProps {
  shownCount: number;
  total: number;
  isLoading: boolean;
  onShowMore: () => void;
  onExport: () => Promise<void>;
}

/** Under a list of money: the rest of it, and the same list as a file. */
export function MoneyListFoot({ shownCount, total, isLoading, onShowMore, onExport }: MoneyListFootProps) {
  if (total === 0) return null;
  return (
    <div className="flex flex-wrap gap-2.5 px-5 pt-4 pb-2 sm:px-7">
      {shownCount < total && (
        <Button type="button" variant="outline" onClick={onShowMore} disabled={isLoading}>
          {isLoading ? 'Loading…' : `Show more, ${total - shownCount} left`}
        </Button>
      )}
      <ExportCsvButton onExport={onExport} />
    </div>
  );
}
