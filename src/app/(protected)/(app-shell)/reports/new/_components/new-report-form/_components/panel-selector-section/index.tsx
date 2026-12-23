'use client';

import { useState } from 'react';
import { useController, type Control } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { SearchInput } from '@/components/ui/search-input';
import { cn } from '@/lib/utils';
import { useListPanels } from '@/features/panels/list-panels/use-list-panels';
import type { NewReportValues } from '../../new-report-form.schema';
import { DepartmentFilter } from './_components/department-filter';
import { TestOption } from './_components/test-option';

interface PanelSelectorSectionProps {
  control: Control<NewReportValues>;
}

export function PanelSelectorSection({ control }: PanelSelectorSectionProps) {
  const {
    field: { value: selectedPanelIds, onChange: setPanelIds, ref: sectionRef },
    fieldState,
  } = useController({ control, name: 'panelIds' });
  const error = fieldState.error?.message;
  const onTogglePanel = (panelId: string) =>
    setPanelIds(
      selectedPanelIds.includes(panelId)
        ? selectedPanelIds.filter((id) => id !== panelId)
        : [...selectedPanelIds, panelId],
    );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { data: panels = [], isLoading } = useListPanels();

  const searchText = searchQuery.trim().toLowerCase();
  const filteredPanels = panels.filter(
    (panel) =>
      (selectedCategory === null || panel.category === selectedCategory) &&
      (panel.name.toLowerCase().includes(searchText) || panel.category.toLowerCase().includes(searchText)),
  );

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      className={cn(
        'bg-card rounded-xl p-4 sm:p-6 border border-border elevation-flat space-y-5 transition-all',
        error && 'border-destructive ring-1 ring-destructive',
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">
            02
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Tests
            </h2>
            <p className="text-xs text-muted-foreground">
              Choose every test ordered for this patient
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900 rounded-md text-xs font-semibold text-destructive animate-in fade-in-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          label="Search tests"
          placeholder="Test name or department"
          className="w-full lg:w-80"
        />
      </div>

      <DepartmentFilter panels={panels} selected={selectedCategory} onSelect={setSelectedCategory} />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="p-3.5 rounded-lg border border-border bg-muted/20 animate-pulse space-y-2.5"
            >
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : filteredPanels.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center space-y-1.5">
          <p className="text-xs font-semibold text-foreground">
            {panels.length === 0
              ? 'No test panels configured in your catalog yet'
              : 'No test panels match your filter'}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {panels.length === 0
              ? 'Add your tests on the Test Catalog page first.'
              : 'Clear the department filter or search query to browse all available tests.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredPanels.map((panel) => (
            <TestOption
              key={panel.id}
              panel={panel}
              isSelected={selectedPanelIds.includes(panel.id)}
              onToggle={() => onTogglePanel(panel.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
