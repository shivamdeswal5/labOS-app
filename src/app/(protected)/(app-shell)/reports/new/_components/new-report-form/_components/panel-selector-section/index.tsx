'use client';

import { useState } from 'react';
import { useController, type Control } from 'react-hook-form';
import { EmptyState, TableSkeleton } from '@/components/shared';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { SearchInput } from '@/components/ui/search-input';
import { useListOfferedPanels } from '@/features/panels/list-panels/use-list-offered-panels';
import { cn } from '@/lib/utils';
import type { NewReportValues } from '../../new-report-form.schema';
import { TestOption } from './_components/test-option';

const ALL = 'All';

/** The lab's tests. The search and departments stay in sight while the list scrolls. */
export function PanelSelectorSection({ control }: { control: Control<NewReportValues> }) {
  const {
    field: { value: selectedIds, onChange: setSelectedIds, ref: sectionRef },
    fieldState: { error },
  } = useController({ control, name: 'panelIds' });
  const { data: panels = [], isLoading } = useListOfferedPanels();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState(ALL);

  const departments = [ALL, ...new Set(panels.map(({ category }) => category))];
  const term = search.trim().toLowerCase();
  const shownPanels = panels.filter(
    ({ name, category }) => (department === ALL || category === department) && `${name} ${category}`.toLowerCase().includes(term),
  );
  const togglePanel = (panelId: string) =>
    setSelectedIds(selectedIds.includes(panelId) ? selectedIds.filter((id) => id !== panelId) : [...selectedIds, panelId]);

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-label="Tests"
      className={cn('rounded-2xl bg-card pb-2 shadow-sheet outline-none', error && 'ring-2 ring-destructive')}
    >
      <div className="sticky top-14 z-10 space-y-3 rounded-t-2xl bg-card px-4 pt-5 pb-4 sm:top-18 sm:px-7">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <h2 className="text-xl font-semibold tracking-tight max-sm:sr-only">Tests</h2>
          <SearchInput value={search} onChange={setSearch} label="Search tests" placeholder="Search tests" className="min-w-48 flex-1" />
        </div>
        {departments.length > 2 && (
          <ChoiceGroup
            label="Department"
            options={departments.map((name) => ({ value: name, label: name }))}
            value={department}
            onChange={setDepartment}
            className="-mx-4 flex-nowrap overflow-x-auto px-4 *:shrink-0 *:whitespace-nowrap [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          />
        )}
        {error && (
          <p role="alert" className="font-semibold text-destructive">
            {error.message}
          </p>
        )}
      </div>

      {isLoading && <TableSkeleton rows={6} columns={2} />}
      {shownPanels.map((panel) => (
        <TestOption key={panel.id} panel={panel} isSelected={selectedIds.includes(panel.id)} onToggle={() => togglePanel(panel.id)} />
      ))}
      {!isLoading && shownPanels.length === 0 && (
        <EmptyState
          title={panels.length === 0 ? 'Your lab has no tests yet' : 'No test has that name'}
          description={panels.length === 0 ? 'Add them under Tests first.' : 'Check the spelling, or choose another department.'}
        />
      )}
    </section>
  );
}
