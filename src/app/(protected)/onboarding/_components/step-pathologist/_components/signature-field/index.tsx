'use client';

import { useId } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useController, type Control } from 'react-hook-form';
import { FormFieldLayout } from '@/components/form/form-field-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toSignatureImage } from '@/lib/signature-image';
import type { PathologistStepValues } from '../../step-pathologist.schema';

interface SignatureFieldProps {
  control: Control<PathologistStepValues>;
}

/** Picks an image of the signature. It is saved with the rest of the form. */
export function SignatureField({ control }: SignatureFieldProps) {
  const inputId = useId();
  const { field } = useController({ control, name: 'signatureUrl' });
  const readImage = useMutation({ mutationFn: toSignatureImage, onSuccess: field.onChange });

  return (
    <FormFieldLayout
      inputId={inputId}
      label="Your signature"
      hint="Optional. A photo or scan on white paper, PNG or JPEG. It is printed on the reports you sign."
      error={readImage.error?.message}
    >
      {field.value ? (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- image data chosen by the user, not a file to optimise */}
          <img src={field.value} alt="Your signature" className="h-20 px-3 py-2 object-contain bg-white border border-border rounded-lg" />
          <Button type="button" variant="outline" size="sm" onClick={() => field.onChange(null)}>
            Remove
          </Button>
        </div>
      ) : (
        <Input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg"
          disabled={readImage.isPending}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) readImage.mutate(file);
          }}
        />
      )}
    </FormFieldLayout>
  );
}
