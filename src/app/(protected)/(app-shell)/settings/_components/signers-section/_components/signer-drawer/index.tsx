'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { StaffMember } from '@/features/labs/labs.interface';
import { useUpdateMember } from '@/features/labs/update-member/use-update-member';
import { useUpdateProfile } from '@/features/labs/update-profile/use-update-profile';
import { SignatureUpload } from '../signature-upload';

const signerSchema = z.object({
  qualification: z.string().trim().max(100, 'Use at most 100 characters'),
  councilRegistrationNumber: z.string().trim().max(50, 'Use at most 50 characters'),
});
type SignerValues = z.infer<typeof signerSchema>;

interface SignerDrawerProps {
  signer: StaffMember;
  isOwn: boolean;
  onClose: () => void;
}

/** What is printed under a signed report. Each person adds their own signature: nobody can set someone else's. */
export function SignerDrawer({ signer, isOwn, onClose }: SignerDrawerProps) {
  const updateProfile = useUpdateProfile();
  const updateMember = useUpdateMember();
  const { isPending, error } = isOwn ? updateProfile : updateMember;
  const { control, handleSubmit } = useForm<SignerValues>({
    resolver: zodResolver(signerSchema),
    defaultValues: { qualification: signer.qualification ?? '', councilRegistrationNumber: signer.councilRegistrationNumber ?? '' },
  });

  const save = handleSubmit((values) => {
    const details = { qualification: values.qualification || null, councilRegistrationNumber: values.councilRegistrationNumber || null };
    if (isOwn) updateProfile.mutate(details, { onSuccess: onClose });
    else updateMember.mutate({ memberId: signer.id, ...details }, { onSuccess: onClose });
  });

  return (
    <Drawer isOpen onClose={onClose} title={signer.fullName} description="Printed under every report they sign" isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <TextField control={control} name="qualification" label="Qualification" placeholder="MD (Pathology)" autoComplete="off" />
        <TextField control={control} name="councilRegistrationNumber" label="Medical council registration number" placeholder="DMC/R/12345" autoComplete="off" />
        <div>
          <p className="mb-2 text-sm font-semibold">Signature</p>
          {signer.signatureUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- image data, nothing for Next to optimise
            <img src={signer.signatureUrl} alt={`Signature of ${signer.fullName}`} className="mb-3 h-24 max-w-full rounded-lg border border-border bg-white object-contain p-3" />
          )}
          {isOwn ? (
            <SignatureUpload hasSignature={Boolean(signer.signatureUrl)} />
          ) : (
            <p className="text-muted-foreground">Only {signer.fullName} can add it, after signing in: Settings, Who signs.</p>
          )}
        </div>
        <DrawerFoot>
          <FormError title="This was not saved" error={error} />
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
