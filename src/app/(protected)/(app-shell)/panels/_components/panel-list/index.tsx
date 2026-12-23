'use client';

import { TablePagination } from '@/components/shared';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { useTablePage } from '@/hooks/use-table-page';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';

interface PanelListProps {
  panels: MasterPanel[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const parameterCountOf = (panel: MasterPanel) => panel.sections.reduce((count, section) => count + section.parameters.length, 0);

export function PanelList({ panels, selectedId, onSelect }: PanelListProps) {
  const visiblePanels = useTablePage(panels);

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <ul className="divide-y divide-border/60">
        {visiblePanels.map((panel) => {
          const parameterCount = parameterCountOf(panel);
          return (
            <li key={panel.id}>
              <button
                type="button"
                onClick={() => onSelect(panel.id)}
                aria-current={panel.id === selectedId || undefined}
                className={cn(
                  'w-full p-3 flex items-start justify-between gap-3 text-left text-xs',
                  panel.id === selectedId ? 'bg-primary/5 dark:bg-primary/10' : 'hover:bg-muted/30',
                )}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground truncate">{panel.name}</span>
                  <span className="text-muted-foreground">
                    {[panel.code, panel.category, `${parameterCount} ${parameterCount === 1 ? 'parameter' : 'parameters'}`]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                <span className="font-mono font-semibold text-foreground">{formatCurrency(panel.price)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <TablePagination totalCount={panels.length} />
    </div>
  );
}
