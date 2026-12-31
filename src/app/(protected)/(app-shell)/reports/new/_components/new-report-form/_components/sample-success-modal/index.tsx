'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Printer } from 'lucide-react';
import { BillPaper } from '@/components/shared/bill-paper';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { describeAgeAndSex } from '@/lib/patient-age';
import { RegisteredBill } from './_components/registered-bill';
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

          {invoice && <RegisteredBill invoice={invoice} onPrint={() => setOpenPrint('receipt')} />}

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

      {isOpen && invoice && openPrint === 'receipt' && <BillPaper invoice={invoice} backLabel="Back to the sample" onClose={() => setOpenPrint(null)} />}
      {/* Only while it is open: it sets the paper size of everything printed meanwhile. */}
      {isOpen && openPrint === 'sticker' && <StickerModal onClose={() => setOpenPrint(null)} sample={sample} />}
    </>
  );
}
