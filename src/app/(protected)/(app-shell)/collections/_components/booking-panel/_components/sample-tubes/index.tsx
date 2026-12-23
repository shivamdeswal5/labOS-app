'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { FormError } from '@/components/form/form-error';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useUpdateCollectionStatus } from '@/features/collections/update-collection-status/use-update-collection-status';
import { TUBE_LABELS } from '../../../../collections.constants';
import { sampleTubeSchema, type SampleTubeValues } from './sample-tubes.schema';

const TUBE_OPTIONS = Object.entries(TUBE_LABELS).map(([value, label]) => ({ value, label }));

/** The tests to collect for and the tubes filled so far. */
export function SampleTubes({ collection }: { collection: CollectionRequest }) {
  const updateStatus = useUpdateCollectionStatus();
  const { control, handleSubmit, reset, setError } = useForm<SampleTubeValues>({
    resolver: zodResolver(sampleTubeSchema),
    defaultValues: { tubeType: 'EDTA', barcode: '' },
  });
  const canAddTubes = collection.status !== 'CANCELLED' && collection.status !== 'DELIVERED_TO_LAB';

  const addTube = handleSubmit((tube) => {
    if (collection.samples.some((sample) => sample.barcode === tube.barcode)) {
      return setError('barcode', { message: 'This tube is already on the list' });
    }
    // Only the new tube is sent: the backend adds it to the saved ones.
    updateStatus.mutate(
      { id: collection.id, dto: { status: collection.status, samples: [tube] } },
      { onSuccess: () => reset({ tubeType: tube.tubeType, barcode: '' }) },
    );
  });

  return (
    <div className="p-4 space-y-3 text-xs">
      <h3 className="text-sm font-semibold text-foreground">Tests and tubes</h3>
      <p className="text-muted-foreground">{collection.testNames.join(', ') || 'No tests were chosen when this was booked.'}</p>

      {collection.samples.length > 0 && (
        <ul className="divide-y divide-border border border-border rounded-md">
          {collection.samples.map((sample) => (
            <li key={sample.id} className="flex items-center justify-between gap-2 p-2.5">
              <span className="font-mono font-bold text-foreground">{sample.barcode}</span>
              <span className="text-muted-foreground">{TUBE_LABELS[sample.tubeType]}</span>
            </li>
          ))}
        </ul>
      )}

      {canAddTubes && (
        <form onSubmit={addTube} noValidate className="space-y-2">
          <div className="grid grid-cols-2 gap-2 items-start">
            <SelectField control={control} name="tubeType" label="Tube" options={TUBE_OPTIONS} />
            <TextField control={control} name="barcode" label="Barcode" placeholder="Scan or type" inputClassName="font-mono uppercase" />
          </div>
          <FormError title="The tube was not saved" error={updateStatus.error} />
          <Button type="submit" size="sm" variant="outline" disabled={updateStatus.isPending} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            {updateStatus.isPending ? 'Saving…' : 'Add tube'}
          </Button>
        </form>
      )}
    </div>
  );
}
