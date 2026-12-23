'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { StaffMember } from '@/features/labs/labs.interface';
import { ROLE_METADATA } from '@/lib/access-control';
import { RegistrationForm } from '../registration-form';
import { SignatureUpload } from '../signature-upload';

interface SignatoryCardProps {
  signatory: StaffMember;
  isCurrentUser: boolean;
}

/** One person who may sign reports: their registration number and the signature image on file. */
export function SignatoryCard({ signatory, isCurrentUser }: SignatoryCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="bg-muted/30 border border-border rounded-lg p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-sm text-foreground">{signatory.fullName}</h3>
          <p className="text-xs text-muted-foreground">{signatory.qualification || 'Qualification not added'}</p>
        </div>
        <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-secondary text-foreground border border-border">
          {ROLE_METADATA[signatory.role].badgeLabel}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 bg-card p-3 rounded-md border border-border text-xs">
        <span className="text-muted-foreground">Council registration</span>
        <span className="font-mono font-semibold text-foreground">
          {signatory.councilRegistrationNumber || 'Not added: cannot sign reports'}
        </span>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-semibold text-muted-foreground block">Signature</span>
        <div className="h-28 bg-white rounded-md border border-dashed border-border p-3 flex items-center justify-center">
          {signatory.signatureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- image data, nothing for Next to optimise
            <img
              src={signatory.signatureUrl}
              alt={`Signature of ${signatory.fullName}`}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <span className="text-xs text-zinc-500">No signature uploaded</span>
          )}
        </div>
      </div>

      {isEditing ? (
        <RegistrationForm
          memberId={signatory.id}
          currentNumber={signatory.councilRegistrationNumber}
          onDone={() => setIsEditing(false)}
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => setIsEditing(true)}>
            Edit registration number
          </Button>
          {isCurrentUser && <SignatureUpload hasSignature={Boolean(signatory.signatureUrl)} />}
        </div>
      )}
    </div>
  );
}
