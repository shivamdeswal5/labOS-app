'use client';

import { useMutation } from '@tanstack/react-query';
import { useController, type Control } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { toStoredImage } from '@/lib/stored-image';
import type { LabDetailsValues } from '../../lab-details-form.schema';

/** The lab's own picture beside its name. Saved with the rest of the form. */
export function LogoField({ control }: { control: Control<LabDetailsValues> }) {
  const { field } = useController({ control, name: 'logoUrl' });
  const readFile = useMutation({ mutationFn: toStoredImage, onSuccess: field.onChange });

  return (
    <div>
      <p className="mb-2 text-sm font-semibold">Logo</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button asChild variant="outline" className="cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
          <label>
            {field.value ? 'Choose another picture' : 'Choose a picture'}
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={({ target }) => {
                const file = target.files?.[0];
                if (file) readFile.mutate(file);
                target.value = '';
              }}
            />
          </label>
        </Button>
        {field.value && (
          <Button type="button" variant="link" onClick={() => field.onChange(null)} className="px-0 text-destructive">
            Remove
          </Button>
        )}
      </div>
      {readFile.error ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {readFile.error.message}
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Printed at the top of reports.</p>
      )}
    </div>
  );
}
