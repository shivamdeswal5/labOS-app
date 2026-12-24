'use client';

import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { formatCurrency } from '@/lib/formatters';
import { SamplesToTake } from './_components/samples-to-take';

interface OrderPanelProps {
  panels: MasterPanel[];
  onRemove: (panelId: string) => void;
}

/** What follows from the chosen tests: the samples to take and the price of each test. */
export function OrderPanel({ panels, onRemove }: OrderPanelProps) {
  if (panels.length === 0) {
    return (
      <div>
        <h2 className="text-lg font-semibold">Bill</h2>
        <p className="mt-1 text-muted-foreground">Choose the tests the doctor asked for. The samples to take and the price appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SamplesToTake panels={panels} />

      <ul aria-label="Chosen tests">
        {panels.map(({ id, name, price }) => (
          <li key={id} className="flex items-center gap-2 border-b border-line">
            <span className="min-w-0 flex-1 py-2.5 leading-snug wrap-anywhere">{name}</span>
            <span>{formatCurrency(price)}</span>
            <Button type="button" variant="ghost" size="icon" onClick={() => onRemove(id)} aria-label={`Remove ${name}`} title="Remove" className="-mr-3 text-muted-foreground">
              <X className="size-4.5" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
