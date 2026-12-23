import { CheckSquare, Clock, Square, TestTube } from 'lucide-react';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';

interface TestOptionProps {
  panel: MasterPanel;
  isSelected: boolean;
  onToggle: () => void;
}

export function TestOption({ panel, isSelected, onToggle }: TestOptionProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isSelected}
      onClick={onToggle}
      className={cn(
        'text-left p-3.5 rounded-lg border transition-all cursor-pointer flex flex-col justify-between space-y-3',
        isSelected ? 'border-primary bg-primary/[0.03] shadow-xs' : 'border-border bg-card hover:border-border/80 hover:bg-muted/20',
      )}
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
}
