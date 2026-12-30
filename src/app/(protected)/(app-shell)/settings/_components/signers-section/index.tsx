'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { StaffMember } from '@/features/labs/labs.interface';
import { cn } from '@/lib/utils';
import { SectionColumns } from '../section-columns';
import { SignerDrawer } from './_components/signer-drawer';
import { describeQualification, describeSigner } from './signers-section.formatter';

interface SignersSectionProps {
  signers: StaffMember[];
  /** The signed-in person. */
  ownId: string;
}

const LINE_WIDTHS = ['100%', '92%', '97%', '60%'];

export function SignersSection({ signers, ownId }: SignersSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const opened = signers.find(({ id }) => id === openId);
  const example = signers.find(({ signatureUrl }) => signatureUrl) ?? signers[0];

  return (
    <SectionColumns
      previewTitle="The end of every report"
      preview={
        <div className="rounded-xl bg-white p-5 text-zinc-900 shadow-raised">
          <div aria-hidden className="space-y-2.5">
            {LINE_WIDTHS.map((width) => (
              <div key={width} style={{ width }} className="h-1.5 rounded-full bg-zinc-200" />
            ))}
          </div>
          {example && (
            <div className="mt-6 flex flex-col items-end text-right">
              {example.signatureUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- image data, nothing for Next to optimise
                <img src={example.signatureUrl} alt={`Signature of ${example.fullName}`} className="h-14 max-w-full object-contain" />
              )}
              <p className="mt-1.5 font-semibold">{example.fullName}</p>
              <p className="text-sm text-zinc-600">{describeQualification(example)}</p>
            </div>
          )}
        </div>
      }
    >
      <ul className="divide-y divide-line">
        {signers.map((signer) => {
          const { text, isReady } = describeSigner(signer);
          return (
            <li key={signer.id} className="flex items-center justify-between gap-4 py-4 first:pt-0">
              <div className="min-w-0">
                <p className="text-base font-semibold wrap-anywhere">{signer.fullName}</p>
                <p className="text-muted-foreground wrap-anywhere">{describeQualification(signer)}</p>
                <p className={cn('font-semibold', isReady ? 'text-signed' : 'text-caution')}>{text}</p>
              </div>
              <Button type="button" variant="outline" onClick={() => setOpenId(signer.id)} aria-label={`Edit ${signer.fullName}`}>
                Edit
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-muted-foreground">Only a pathologist or the owner, with a medical council registration number, can sign a report.</p>
      {opened && <SignerDrawer signer={opened} isOwn={opened.id === ownId} onClose={() => setOpenId(null)} />}
    </SectionColumns>
  );
}
