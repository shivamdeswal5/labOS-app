'use client';

import { useEffect, useRef, type ComponentType } from 'react';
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
  const rowRef = useRef<HTMLDivElement>(null);

  // On a phone the row scrolls sideways: the chosen tab must not stay out of sight.
  useEffect(() => {
    const row = rowRef.current;
    const chosen = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && chosen) row.scrollLeft = chosen.offsetLeft - row.offsetLeft - (row.clientWidth - chosen.clientWidth) / 2;
  }, [value]);

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label={label}
      className={cn('flex w-fit max-w-full overflow-x-auto rounded-lg sm:flex-wrap bg-muted p-[3px] [scrollbar-width:none]', className)}
    >
      {tabs.map(({ value: tabValue, label: tabLabel, icon: Icon, count }) => (
        <button
          key={tabValue}
          type="button"
          aria-pressed={tabValue === value}
          onClick={() => onChange(tabValue)}
          className={cn(
            'inline-flex h-10.5 flex-auto items-center justify-center gap-1.5 rounded-[9px] px-3.5 whitespace-nowrap sm:h-9.5',
            tabValue === value ? 'bg-card font-semibold text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {Icon && <Icon className="size-4" />}
          {tabLabel}
          {count !== undefined && <span className="font-normal text-muted-foreground">{count}</span>}
        </button>
      ))}
    </div>
  );
}
