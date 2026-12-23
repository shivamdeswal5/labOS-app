'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Printer } from 'lucide-react';
import { QueryErrorState, TableSkeleton } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { useListDoctorLedger } from '@/features/referrals/list-doctor-ledger/use-list-doctor-ledger';
import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { describeCommission } from '../../doctors-tab.formatter';
import { DoctorStatementModal } from './_components/doctor-statement-modal';
import { SettleCommissionModal } from './_components/settle-commission-modal';

/** One doctor: what is owed, and every commission entry. */
export function DoctorLedger({ doctor }: { doctor: ReferringDoctor }) {
  const { data: entries = [], isLoading, error, refetch, isFetching } = useListDoctorLedger(doctor.id);
  const [openDialog, setOpenDialog] = useState<'settle' | 'statement' | null>(null);
  const unpaidEntries = entries.filter((entry) => entry.status === 'PENDING');
  const closeDialog = () => setOpenDialog(null);

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm divide-y divide-border text-xs">
      <div className="p-4 space-y-1">
        <h2 className="text-lg font-bold text-foreground">{doctor.name}</h2>
        <p className="text-muted-foreground">{[doctor.clinic, doctor.phone, doctor.email].filter(Boolean).join(' · ') || 'No contact details'}</p>
        <p className="text-foreground">Commission: {describeCommission(doctor)}</p>
        {doctor.notes && <p className="text-muted-foreground">{doctor.notes}</p>}
      </div>

      <div className="p-4 space-y-3">
        <p className="flex items-baseline justify-between">
          <span className="font-medium text-muted-foreground">Not paid yet</span>
          <span className="text-2xl font-bold font-mono text-foreground">{formatCurrency(doctor.pendingAmount)}</span>
        </p>
        <div className="flex gap-2">
          <Button type="button" size="sm" onClick={() => setOpenDialog('settle')} disabled={unpaidEntries.length === 0} className="gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Mark as paid
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setOpenDialog('statement')}
            disabled={entries.length === 0}
            className="gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            Statement
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-foreground">Entries</h3>
        {error && <QueryErrorState title="The entries could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
        {isLoading && <TableSkeleton rows={3} columns={2} />}
        {!isLoading && !error && entries.length === 0 && <p className="py-4 text-center text-muted-foreground">No commission entries yet.</p>}
        <ul className="divide-y divide-border/60">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-start justify-between gap-3 py-2">
              <div>
                <p className="text-foreground">{entry.notes || 'Referral'}</p>
                <p className="text-muted-foreground">
                  {formatDate(entry.createdAt)}
                  {entry.reportId && (
                    <>
                      {' · '}
                      <Link href={`/reports/${entry.reportId}/preview`} className="text-primary hover:underline">
                        Open report
                      </Link>
                    </>
                  )}
                </p>
              </div>
              <div className="text-right whitespace-nowrap">
                <p className="font-mono font-semibold text-foreground">{formatCurrency(entry.amount)}</p>
                <p className={cn(entry.status === 'PENDING' ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400')}>
                  {entry.status === 'PENDING' ? 'Not paid' : `Paid ${entry.settledAt ? formatDate(entry.settledAt) : ''}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {openDialog === 'settle' && <SettleCommissionModal doctor={doctor} entries={unpaidEntries} onClose={closeDialog} />}
      {openDialog === 'statement' && <DoctorStatementModal doctor={doctor} entries={entries} onClose={closeDialog} />}
    </div>
  );
}
