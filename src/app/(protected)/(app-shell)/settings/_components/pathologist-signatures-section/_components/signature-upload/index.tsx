'use client';

import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useUpdateProfile } from '@/features/labs/update-profile/use-update-profile';
import { toSignatureImage } from '@/lib/signature-image';

interface SignatureUploadProps {
  hasSignature: boolean;
}

/** The signed-in person adds or replaces their own signature. Nobody can set someone else's. */
export function SignatureUpload({ hasSignature }: SignatureUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const updateProfile = useUpdateProfile();
  const upload = useMutation({
    mutationFn: async (file: File) => updateProfile.mutateAsync({ signatureUrl: await toSignatureImage(file) }),
  });

  return (
    <div className="space-y-1">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        aria-label="Signature image"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) upload.mutate(file);
          event.target.value = '';
        }}
      />
      <Button type="button" size="sm" variant="outline" disabled={upload.isPending} onClick={() => inputRef.current?.click()}>
        {upload.isPending ? 'Saving…' : hasSignature ? 'Replace signature' : 'Upload signature'}
      </Button>
      {upload.error && (
        <p role="alert" className="text-[11px] text-destructive">
          {upload.error.message}
        </p>
      )}
    </div>
  );
}
