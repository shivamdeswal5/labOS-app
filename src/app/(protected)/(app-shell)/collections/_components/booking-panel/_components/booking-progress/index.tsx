'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { CollectionRequest, CollectionStatus } from '@/features/collections/collections.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';

export type BookingAction = 'ASSIGN' | 'IN_TRANSIT' | 'SAMPLE_COLLECTED' | 'CHECK_IN' | 'CANCEL';

interface BookingProgressProps {
  collection: CollectionRequest;
  onAction: (action: BookingAction) => void;
  isUpdating: boolean;
}

const STEPS: { status: CollectionStatus; label: string }[] = [
  { status: 'REQUESTED', label: 'Booked' },
  { status: 'ASSIGNED', label: 'Assigned' },
  { status: 'IN_TRANSIT', label: 'On the way' },
  { status: 'SAMPLE_COLLECTED', label: 'Collected' },
  { status: 'DELIVERED_TO_LAB', label: 'At the lab' },
];

const NEXT_ACTION: Partial<Record<CollectionStatus, { action: BookingAction; label: string }>> = {
  ASSIGNED: { action: 'IN_TRANSIT', label: 'Left for the patient' },
  IN_TRANSIT: { action: 'SAMPLE_COLLECTED', label: 'Sample collected' },
  SAMPLE_COLLECTED: { action: 'CHECK_IN', label: 'Check in at the lab' },
};

export function BookingProgress({ collection, onAction, isUpdating }: BookingProgressProps) {
  const { can } = useRBAC();
  const currentStep = STEPS.findIndex((step) => step.status === collection.status);
  const nextAction = can('COLLECTIONS:COLLECT') ? NEXT_ACTION[collection.status] : undefined;
  const isOpen = collection.status !== 'CANCELLED' && collection.status !== 'DELIVERED_TO_LAB';
  const canDispatch = can('COLLECTIONS:DISPATCH');

  return (
    <div className="space-y-3 text-xs">
      <h3 className="text-sm font-semibold text-foreground">Progress</h3>
      {collection.status === 'CANCELLED' ? (
        <p className="text-muted-foreground">This booking is cancelled.</p>
      ) : (
        <ol className="grid grid-cols-5 gap-1 text-center text-[11px]">
          {STEPS.map((step, index) => (
            <li
              key={step.status}
              aria-current={index === currentStep ? 'step' : undefined}
              className={cn(
                'p-1.5 rounded border',
                index === currentStep && 'bg-primary text-primary-foreground border-primary font-bold',
                index < currentStep && 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
                index > currentStep && 'bg-muted/40 text-muted-foreground border-border',
              )}
            >
              {step.label}
            </li>
          ))}
        </ol>
      )}

      <p className="text-muted-foreground">
        Who goes: <span className="font-semibold text-foreground">{collection.assignedPhlebotomistName ?? 'nobody yet'}</span>
      </p>

      <div className="flex flex-col gap-2">
        {nextAction && (
          <Button type="button" onClick={() => onAction(nextAction.action)} disabled={isUpdating}>
            {isUpdating ? 'Saving…' : nextAction.label}
          </Button>
        )}
        {collection.status === 'DELIVERED_TO_LAB' && can('REPORTS:CREATE') && (
          <Button asChild>
            <Link href={`/reports/new?collectionId=${collection.id}`}>Register the sample</Link>
          </Button>
        )}
        {isOpen && canDispatch && (
          <>
            <Button type="button" variant={collection.status === 'REQUESTED' ? 'default' : 'outline'} onClick={() => onAction('ASSIGN')}>
              {collection.status === 'REQUESTED' ? 'Choose who goes' : 'Send someone else'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => onAction('CANCEL')} className="text-destructive">
              Cancel booking
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
