'use client';

import { ArrowDownToLine, Printer } from 'lucide-react';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import type { CommissionLedgerEntry, ReferringDoctor } from '@/features/referrals/referrals.interface';
import { exportToCsv } from '@/lib/csv-exporter';
import { formatCurrency, formatDate, todayInIndia } from '@/lib/formatters';

interface DoctorStatementModalProps {
  doctor: ReferringDoctor;
  entries: CommissionLedgerEntry[];
  onClose: () => void;
}

const totalOf = (entries: CommissionLedgerEntry[]) => entries.reduce((sum, entry) => sum + entry.amount, 0);

/** A statement to print or save as PDF. Amounts are before tax: LabOS does not know the doctor's PAN or yearly total. */
export function DoctorStatementModal({ doctor, entries, onClose }: DoctorStatementModalProps) {
  const { data: lab, error } = useGetLab();
  const paidTotal = totalOf(entries.filter((entry) => entry.status === 'SETTLED'));
  const unpaidTotal = totalOf(entries.filter((entry) => entry.status === 'PENDING'));

  const exportStatement = () =>
    exportToCsv({
      filename: `commission-statement-${doctor.name.replace(/[^a-zA-Z0-9]+/g, '-')}-${todayInIndia()}`,
      headers: ['Date', 'Details', 'Amount (INR)', 'Status', 'Paid on'],
      rows: entries.map((entry) => [
        formatDate(entry.createdAt),
        entry.notes || 'Referral',
        entry.amount,
        entry.status === 'SETTLED' ? 'Paid' : 'Not paid',
        entry.settledAt && formatDate(entry.settledAt),
      ]),
    });

  return (
    <Modal isOpen onClose={onClose} title="Commission statement" size="full" isPrintable>
      <div className="space-y-5 text-sm">
        <LoadErrors errors={[error]} />
        <div className="flex flex-wrap justify-end gap-2 print:hidden">
          <Button type="button" size="sm" variant="outline" onClick={exportStatement} className="gap-1.5">
            <ArrowDownToLine className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button type="button" size="sm" onClick={() => window.print()} disabled={!lab} className="gap-1.5">
            <Printer className="w-3.5 h-3.5" />
            Print or save as PDF
          </Button>
        </div>

        <header className="pb-3 border-b-2 border-foreground/70 text-center">
          <h1 className="text-lg font-bold">{lab?.name}</h1>
          <p>{[lab?.address, lab?.phoneNumbers?.join(', ')].filter(Boolean).join(' · ')}</p>
          <p className="mt-2 font-semibold">Referral commission statement</p>
        </header>

        <div className="flex justify-between gap-4">
          <div>
            <p className="font-bold text-sm">{doctor.name}</p>
            <p>{doctor.clinic}</p>
          </div>
          <p>Date: {formatDate(new Date())}</p>
        </div>

        <table className="w-full text-left">
          <thead className="border-b border-border">
            <tr>
              <th className="hidden py-2 pr-3 sm:table-cell print:table-cell">Date</th>
              <th className="py-2">Details</th>
              <th className="py-2">Status</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className="hidden py-2 pr-3 whitespace-nowrap sm:table-cell print:table-cell">{formatDate(entry.createdAt)}</td>
                <td className="py-2 pr-3 wrap-anywhere">
                  {entry.notes || 'Referral'}
                  <span className="block text-muted-foreground sm:hidden print:hidden">{formatDate(entry.createdAt)}</span>
                </td>
                <td className="py-2 pr-3">
                  {entry.status === 'SETTLED' ? `Paid ${entry.settledAt ? formatDate(entry.settledAt) : ''}` : 'Not paid'}
                </td>
                <td className="py-2 text-right">{formatCurrency(entry.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto w-full max-w-64 space-y-1">
          <div className="flex justify-between">
            <dt>Paid</dt>
            <dd>{formatCurrency(paidTotal)}</dd>
          </div>
          <div className="flex justify-between font-bold text-sm">
            <dt>Not paid yet</dt>
            <dd>{formatCurrency(unpaidTotal)}</dd>
          </div>
        </dl>
        <p className="text-muted-foreground">Amounts are before any tax deduction (TDS). Ask your accountant what to deduct.</p>
      </div>
    </Modal>
  );
}
