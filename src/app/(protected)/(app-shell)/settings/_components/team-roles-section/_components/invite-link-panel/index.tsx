'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';

interface InviteLinkPanelProps {
  memberName: string;
  labName: string;
  inviteLink: string;
}

/**
 * Shows a single-use sign-in link for a staff member, with copy and WhatsApp buttons.
 * The link signs them in once and asks them to choose a password. It expires after Supabase's link lifetime
 * (1 hour by default), so the owner should send it right away; a new one can be created from the team list.
 */
export function InviteLinkPanel({ memberName, labName, inviteLink }: InviteLinkPanelProps) {
  const [copyResult, setCopyResult] = useState<'copied' | 'failed' | null>(null);

  const message = `Hi ${memberName}, you have been added to ${labName} on LabOS. Open this link to set your password and sign in (it works once and expires soon): ${inviteLink}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopyResult('copied');
    } catch {
      setCopyResult('failed');
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground">
        Send this link to <span className="font-semibold">{memberName}</span>. It works once, signs them in and asks
        them to choose a password. It expires soon (1 hour by default), so send it now. If it expires, create a new one
        from the team list.
      </p>
      <Input readOnly value={inviteLink} onFocus={(event) => event.target.select()} aria-label="Invite link" className="font-mono text-xs" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={copyLink}>
          {copyResult === 'copied' ? 'Copied' : 'Copy link'}
        </Button>
        <Button asChild size="sm" className="gap-1.5">
          <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="w-4 h-4" />
            Send on WhatsApp
          </a>
        </Button>
      </div>
      {copyResult === 'failed' && (
        <p role="alert" className="text-xs text-destructive">
          Your browser did not allow copying. Select the link above and copy it by hand.
        </p>
      )}
    </div>
  );
}
