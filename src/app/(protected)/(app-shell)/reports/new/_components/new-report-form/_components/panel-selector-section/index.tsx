'use client';

import { useState } from 'react';
import { useController, type Control } from 'react-hook-form';
import { CheckSquare, Square, Clock, TestTube, AlertCircle } from 'lucide-react';
import { SearchInput } from '@/components/ui/search-input';
import { cn } from '@/lib/utils';
import { useListPanels } from '@/features/panels/list-panels/use-list-panels';
import { formatCurrency } from '@/lib/formatters';
import type { NewReportValues } from '../../new-report-form.schema';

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
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const { data: panels = [], isLoading } = useListPanels();

  const categories = ['All', ...new Set(panels.map((panel) => panel.category))];
  const searchText = searchQuery.trim().toLowerCase();
  const filteredPanels = panels.filter(
    (panel) =>
      (selectedCategory === 'All' || panel.category === selectedCategory) &&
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
      {/* Section Header with Search & Filter */}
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

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mr-1">
          Department:
        </span>
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          const count =
            cat === 'All'
              ? panels.length
              : panels.filter((p) => p.category === cat).length;

          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-7 px-3 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                  : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`text-[10px] px-1 rounded ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-border text-muted-foreground'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Panel Cards Grid */}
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
          {filteredPanels.map((panel) => {
            const isSelected = selectedPanelIds.includes(panel.id);

            return (
              <button
                key={panel.id}
                type="button"
                role="checkbox"
                aria-checked={isSelected}
                onClick={() => onTogglePanel(panel.id)}
                className={`text-left p-3.5 rounded-lg border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  isSelected
                    ? 'border-primary bg-primary/[0.03] shadow-xs'
                    : 'border-border bg-card hover:border-border/80 hover:bg-muted/20'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-primary shrink-0">
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 fill-primary text-primary-foreground" />
                    ) : (
                      <Square className="w-4 h-4 text-muted-foreground" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-foreground line-clamp-1">
                      {panel.name}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-muted-foreground">
                      <TestTube className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {panel.specimenType || 'Specimen not set'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs">
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
                    <Clock className="w-3 h-3" />
                    <span>{panel.tatMinutes ? `${panel.tatMinutes}m TAT` : 'TAT not set'}</span>
                  </div>
                  <div className="font-bold font-mono text-foreground">
                    {formatCurrency(panel.price)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
