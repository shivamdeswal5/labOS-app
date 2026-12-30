'use client';

import { useState } from 'react';
import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useUpdateCollectionStatus } from '@/features/collections/update-collection-status/use-update-collection-status';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { tubesOf } from '../../../../visits.formatter';

interface ArrivedTubesDrawerProps {
  visit: CollectionRequest;
  panels: MasterPanel[];
  onClose: () => void;
}

/** Nothing is ticked at first, so a missing tube is noticed. It is then written on the visit. */
export function ArrivedTubesDrawer({ visit, panels, onClose }: ArrivedTubesDrawerProps) {
  const updateStatus = useUpdateCollectionStatus();
  const [arrivedIds, setArrivedIds] = useState<string[]>([]);
  const tubes = tubesOf(visit, panels);
  const missing = tubes.filter(({ key }) => !arrivedIds.includes(key));
  const isSomeMissing = arrivedIds.length > 0 && missing.length > 0;

  const toggleTube = (id: string) => setArrivedIds((ids) => (ids.includes(id) ? ids.filter((arrivedId) => arrivedId !== id) : [...ids, id]));
  const save = () =>
    updateStatus.mutate({ id: visit.id, dto: { status: 'DELIVERED_TO_LAB', missingSampleIds: missing.map(({ key }) => key) } }, { onSuccess: onClose });

  return (
    <Drawer isOpen onClose={onClose} title="Which tubes arrived?" description={visit.patientName}>
      <div className="space-y-2.5 pt-1">
        {tubes.map(({ key, name, barcode }) => (
          <label key={key} className="flex min-h-15 cursor-pointer items-center gap-3 rounded-lg border border-border px-3.5 has-checked:border-primary has-checked:bg-chosen">
            <Checkbox checked={arrivedIds.includes(key)} onChange={() => toggleTube(key)} />
            <span className="flex-1 font-medium">{name}</span>
            <span className="text-muted-foreground">Label {barcode}</span>
          </label>
        ))}
        {isSomeMissing && (
          <p className="rounded-[14px] bg-caution-wash px-4 py-3.5 text-caution">
            {missing.map(({ name }) => name).join(' and ')} did not arrive. This is written on the visit, so someone can follow it up.
          </p>
        )}
      </div>
      <DrawerFoot>
        <FormError title="This was not saved" error={updateStatus.error} />
        <Button type="button" onClick={save} disabled={arrivedIds.length === 0 || updateStatus.isPending} className="w-full">
          {updateStatus.isPending ? 'Saving…' : isSomeMissing ? `Save, ${missing.length} missing` : 'All arrived'}
        </Button>
      </DrawerFoot>
    </Drawer>
  );
}
