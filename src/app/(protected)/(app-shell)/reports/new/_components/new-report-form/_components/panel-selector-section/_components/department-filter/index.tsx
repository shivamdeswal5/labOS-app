import type { MasterPanel } from '@/features/panels/panels.interface';
import { cn } from '@/lib/utils';

interface DepartmentFilterProps {
  panels: MasterPanel[];
  /** Null shows every department. */
  selected: string | null;
  onSelect: (department: string | null) => void;
}

export function DepartmentFilter({ panels, selected, onSelect }: DepartmentFilterProps) {
  const departments = [...new Set(panels.map((panel) => panel.category))].map((name) => ({
    value: name,
    label: name,
    count: panels.filter((panel) => panel.category === name).length,
  }));

  return (
    <div role="group" aria-label="Department" className="flex flex-wrap items-center gap-1.5">
      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mr-1">Department:</span>
      {[{ value: null, label: 'All', count: panels.length }, ...departments].map(({ value, label, count }) => {
        const isSelected = selected === value;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(value)}
            className={cn(
              'h-7 px-3 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5',
              isSelected
                ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {label}
            <span className={cn('text-[10px] px-1 rounded', isSelected ? 'bg-white/20 text-white' : 'bg-border text-muted-foreground')}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
