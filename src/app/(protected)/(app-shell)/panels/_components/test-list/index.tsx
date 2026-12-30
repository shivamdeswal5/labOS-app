import type { ReactNode } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ListHeading, ListRow, SplitList } from '@/components/layout/split-page';
import { Button } from '@/components/ui/button';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { formatCurrency } from '@/lib/formatters';
import { describeReadyTime, groupTests } from '../../tests.formatter';

interface TestListProps {
  tests: MasterPanel[];
  searchText: string;
  toolbar: ReactNode;
  selectedId?: string;
  onOpen: (testId: string) => void;
}

/** What the lab offers, with prices. */
export function TestList({ tests, searchText, toolbar, selectedId, onOpen }: TestListProps) {
  const { can } = useRBAC();
  const groups = groupTests(tests, searchText);
  const offeredCount = tests.filter(({ isOffered }) => isOffered).length;
  const addButton = (variant: 'mint' | 'outline', label: string) =>
    can('SETTINGS:TEST_CATALOG') && (
      <Button asChild variant={variant}>
        <Link href="/panels?new=test">
          <Plus className="size-4.5" />
          {label}
        </Link>
      </Button>
    );

  return (
    <SplitList
      label="Tests"
      phoneHead={
        <div className="flex min-h-12 items-center justify-between gap-3">
          <h1 className="flex items-baseline gap-2.5">
            <span className="text-[44px] leading-none font-medium tracking-[-0.045em]">{offeredCount}</span>
            <span className="text-xl font-medium tracking-tight">{offeredCount === 1 ? 'test' : 'tests'} you offer</span>
          </h1>
          {addButton('mint', 'Add')}
        </div>
      }
      toolbar={toolbar}
    >
      {groups.map(({ title, tests: groupedTests }) => (
        <section key={title} className="pb-2">
          <ListHeading>{title}</ListHeading>
          {groupedTests.map((test) => (
            <ListRow key={test.id} isCurrent={test.id === selectedId} onOpen={() => onOpen(test.id)} className="flex items-center gap-4">
              <span className="min-w-0 flex-1">
                <span className="block text-base leading-snug font-semibold wrap-anywhere">{test.name}</span>
                <span className="block text-sm text-muted-foreground">{describeReadyTime(test)}</span>
              </span>
              <span>{formatCurrency(test.price)}</span>
            </ListRow>
          ))}
        </section>
      ))}
      {groups.length === 0 && (
        <div className="px-5 py-8 text-center">
          <p className="mb-4 font-semibold">{tests.length === 0 ? 'No tests yet' : 'Nothing found'}</p>
          {addButton('outline', 'Add a test')}
        </div>
      )}
    </SplitList>
  );
}
