'use client';

import { useState } from 'react';
import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useSettleCommission } from '@/features/referrals/settle-commission/use-settle-commission';
import type { CommissionLedgerEntry, ReferringDoctor } from '@/features/referrals/referrals.interface';
import { formatCurrency } from '@/lib/formatters';

interface SettleCommissionModalProps {
  doctor: ReferringDoctor;
  /** The unpaid entries. */
  entries: CommissionLedgerEntry[];
  onClose: () => void;
}

export function SettleCommissionModal({ doctor, entries: currentEntries, onClose }: SettleCommissionModalProps) {
  const settleCommission = useSettleCommission();
  // Fixed when the dialog opens: an entry that arrives meanwhile must not be paid without being seen.
  const [entries] = useState(currentEntries);
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);

  const markAsPaid = () => settleCommission.mutate({ entryIds: entries.map((entry) => entry.id) }, { onSuccess: onClose });

  return (
    <Modal isOpen onClose={onClose} title="Mark commission as paid" size="md">
      <div className="space-y-4 text-sm">
        <p>
          Mark <strong>{formatCurrency(total)}</strong> for {entries.length} {entries.length === 1 ? 'entry' : 'entries'} as paid to{' '}
          <strong>{doctor.name}</strong>?
        </p>
        <p className="text-sm text-muted-foreground">
          LabOS does not send any money. Pay the doctor first, then mark it here. This cannot be undone.
        </p>
        <FormError title="Nothing was marked as paid" error={settleCommission.error} />
        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={markAsPaid} disabled={settleCommission.isPending}>
            {settleCommission.isPending ? 'Saving…' : 'Mark as paid'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
