import { Checkbox } from '@/components/ui/checkbox';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { formatCurrency, formatDuration } from '@/lib/formatters';

interface TestOptionProps {
  panel: MasterPanel;
  isSelected: boolean;
  onToggle: () => void;
}

export function TestOption({ panel, isSelected, onToggle }: TestOptionProps) {
  const details = [panel.specimens.join('; ') || 'Sample not set', panel.tatMinutes && `ready in ${formatDuration(panel.tatMinutes)}`].filter(Boolean).join(', ');
  return (
    <label className="flex min-h-15 cursor-pointer items-center gap-4 border-t border-line px-4 py-2.5 hover:bg-secondary has-checked:bg-chosen sm:px-7">
      <Checkbox checked={isSelected} onChange={onToggle} />
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-medium">{panel.name}</span>
        <span className="block text-sm text-muted-foreground">{details}</span>
      </span>
      <span>{formatCurrency(panel.price)}</span>
    </label>
  );
}
