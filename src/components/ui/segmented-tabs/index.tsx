import type { ComponentType } from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedTab<TValue extends string> {
  value: TValue;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  count?: number;
}

interface SegmentedTabsProps<TValue extends string> {
  /** Read by screen readers. */
  label: string;
  tabs: readonly SegmentedTab<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  className?: string;
}

/** A row of choices where exactly one is active: page tabs and status filters. */
export function SegmentedTabs<TValue extends string>({ label, tabs, value, onChange, className }: SegmentedTabsProps<TValue>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('flex w-fit max-w-full gap-1 overflow-x-auto p-1 bg-muted rounded-lg border border-border', className)}
    >
      {tabs.map(({ value: tabValue, label: tabLabel, icon: Icon, count }) => (
        <button
          key={tabValue}
          type="button"
          role="tab"
          aria-selected={tabValue === value}
          onClick={() => onChange(tabValue)}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors',
            tabValue === value ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {Icon && <Icon className="w-3.5 h-3.5" />}
          {tabLabel}
          {count !== undefined && <span className="font-mono text-[11px] opacity-70">({count})</span>}
        </button>
      ))}
    </div>
  );
}
