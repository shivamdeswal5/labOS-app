'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Printer } from 'lucide-react';
import { InvoiceReceiptModal } from '@/components/shared/invoice-receipt-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { amountDueOf } from '@/lib/amount-due';
import { INVOICE_STATUS_LABELS } from '@/lib/billing-labels';
import { formatCurrency } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';
import { StickerModal } from './_components/sticker-modal';
import type { SampleSuccessModalProps } from './sample-success-modal.interface';

export function SampleSuccessModal({ isOpen, onClose, sample, onRegisterNext }: SampleSuccessModalProps) {
  const [openPrint, setOpenPrint] = useState<'sticker' | 'receipt' | null>(null);
  const { reportId, reportNumber, patient, panels } = sample;
  const testNames = panels.map(({ name }) => name).join(', ');
  // The create response has no patient or test names on the invoice, so the receipt takes them from the sample.
  const invoice = sample.invoice && {
    ...sample.invoice,
    patientName: sample.invoice.patientName ?? patient.name,
    patientMrn: sample.invoice.patientMrn ?? patient.patientNumber,
    testsBilled: sample.invoice.testsBilled || testNames,
  };

  const leftToPay = invoice ? amountDueOf(invoice) : 0;

  return (
    <>
      <Modal isOpen={isOpen && !openPrint} onClose={onClose} size="lg" title="Sample registered">
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-border bg-muted/40">
            <div>
              <p className="text-sm text-muted-foreground">Sample number</p>
              <p className="text-lg font-bold select-all">{reportNumber}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => setOpenPrint('sticker')}>
              <Printer className="size-4.5" />
              Print stickers
            </Button>
          </div>

          <dl className="space-y-2">
            <div>
              <dt className="text-sm text-muted-foreground">Patient</dt>
              <dd>
                <strong>{patient.name}</strong>, {describeAgeAndSex(patient)}, {patient.patientNumber}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Tests</dt>
              <dd>{testNames}</dd>
            </div>
          </dl>

          {invoice && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-border">
              <div>
                <p className="flex items-center gap-2 font-semibold">
                  {formatCurrency(invoice.totalAmount)}
                  <Badge variant={invoice.paymentStatus === 'PAID' ? 'success' : 'warning'}>{INVOICE_STATUS_LABELS[invoice.paymentStatus]}</Badge>
                </p>
                <p className="text-muted-foreground">
                  Bill {invoice.invoiceNumber}
                  {invoice.paidAmount > 0 && leftToPay > 0 && `, ${formatCurrency(leftToPay)} left to pay`}
                </p>
              </div>
              <Button type="button" variant="outline" onClick={() => setOpenPrint('receipt')}>
                <Printer className="size-4.5" />
                {invoice.paymentStatus === 'PAID' ? 'Print receipt' : 'Print bill'}
              </Button>
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-2 pt-4 border-t border-border">
            <Button type="button" onClick={onRegisterNext}>
              Next patient
            </Button>
            <Button asChild variant="outline">
              <Link href={`/reports/${reportId}/entry`}>Enter results</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Today</Link>
            </Button>
          </div>
        </div>
      </Modal>

      {invoice && <InvoiceReceiptModal isOpen={isOpen && openPrint === 'receipt'} invoice={invoice} onClose={() => setOpenPrint(null)} />}
      {/* Only while it is open: it sets the paper size of everything printed meanwhile. */}
      {isOpen && openPrint === 'sticker' && <StickerModal onClose={() => setOpenPrint(null)} sample={sample} />}
    </>
  );
}
