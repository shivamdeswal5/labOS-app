'use client';

import { useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ChevronLeft, Printer } from 'lucide-react';
import { SideSection } from '@/components/layout/side-section';
import { QueryErrorState } from '@/components/shared/query-error-state';
import { TakePaymentDrawer } from '@/components/shared/take-payment-drawer';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { Invoice } from '@/features/billing/billing.interface';
import { useGetInvoice } from '@/features/billing/get-invoice/use-get-invoice';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useDialog } from '@/hooks/use-dialog';
import { amountDueOf } from '@/lib/amount-due';
import { describeBalance, toBillMessage } from '@/lib/bill-lines';
import { formatCurrency } from '@/lib/formatters';
import { whatsAppLink } from '@/lib/whatsapp-link';
import { BillSheet } from './_components/bill-sheet';
import { PAPER_SIZE_OPTIONS, ROLL_WIDTH_MM, savedPaperSize, savePaperSize, type BillPaperSize } from './bill-paper.constants';

const MM_PER_PIXEL = 25.4 / 96;

interface BillPaperProps {
  /** The bill as the page that opens this has it. */
  invoice: Invoice;
  /** Where closing leads, e.g. "Back to the bill". */
  backLabel: string;
  onClose: () => void;
}

/** The bill over the whole page: the paper as it prints, and beside it what is left to do with it. */
export function BillPaper({ invoice: listed, backLabel, onClose }: BillPaperProps) {
  const { data: lab, error: labError, refetch: refetchLab, isFetching: isLabFetching } = useGetLab();
  const { data: invoice = listed } = useGetInvoice(listed.id, listed);
  const [size, setSize] = useState<BillPaperSize>(savedPaperSize);
  const [rollLengthMm, setRollLengthMm] = useState(200);
  const [isPaying, setIsPaying] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  // While the payment panel is open, Escape closes only that one.
  const panelRef = useDialog(true, isPaying ? () => undefined : onClose);

  const due = amountDueOf(invoice);
  const kind = due > 0 ? 'Bill' : 'Receipt';

  const chooseSize = (next: BillPaperSize) => {
    setSize(next);
    savePaperSize(next);
  };
  const print = () => {
    // A roll has no pages: the paper is cut as long as the bill is.
    const height = sheetRef.current?.offsetHeight ?? 0;
    if (size === 'ROLL') flushSync(() => setRollLengthMm(Math.ceil(height * MM_PER_PIXEL) + 8));
    window.print();
  };

  const printButton = (
    <Button type="button" onClick={print} disabled={!lab} className="flex-1">
      <Printer className="size-4.5" />
      Print
    </Button>
  );
  const whatsAppButton = invoice.patientPhone && (
    <Button asChild variant="outline" className="flex-1">
      <a href={whatsAppLink(invoice.patientPhone, toBillMessage(invoice, lab?.name))} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon className="size-4.5" />
        WhatsApp
      </a>
    </Button>
  );

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${kind} ${invoice.invoiceNumber}`}
      tabIndex={-1}
      data-printable-area
      className="fixed inset-0 z-50 flex animate-fade-in flex-col overflow-y-auto bg-background outline-none print:static print:block print:overflow-visible print:bg-white"
    >
      <style>{`@media print { @page { size: ${size === 'ROLL' ? `${ROLL_WIDTH_MM}mm ${rollLengthMm}mm` : `${size} portrait`}; margin: 0; } }`}</style>

      <div className="bg-deep px-4 pt-2 pb-5 text-deep-foreground sm:px-8 sm:pt-4 sm:pb-20 print:hidden">
        <button type="button" onClick={onClose} className="-ml-1.5 inline-flex min-h-11 items-center gap-1 pr-2 text-deep-muted hover:text-white">
          <ChevronLeft className="size-5" />
          {backLabel}
        </button>
        <h1 className="text-[26px] leading-tight font-medium tracking-tight wrap-anywhere sm:text-[40px]">{invoice.patientName ?? 'Name not recorded'}</h1>
        <p className="mt-1.5 text-deep-muted">
          {kind} {invoice.invoiceNumber}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-3 sm:-mt-14 sm:gap-5 sm:px-6 sm:pb-10 md:grid md:grid-cols-[minmax(0,1fr)_20rem] md:items-start print:m-0 print:block print:p-0">
        <BillSheet ref={sheetRef} invoice={invoice} lab={lab} size={size} />

        <div className="flex flex-col gap-3 sm:gap-6 sm:rounded-[20px] sm:bg-card sm:p-6 sm:shadow-sheet md:sticky md:top-5 print:hidden">
          {labError && <QueryErrorState title="The lab’s name could not be loaded" error={labError} onRetry={refetchLab} isRetrying={isLabFetching} />}
          <SideSection>
            {due > 0 ? (
              <>
                <p className="text-3xl font-semibold tracking-tight">{formatCurrency(due)}</p>
                <p className="text-muted-foreground">to collect</p>
                <Button type="button" variant="outline" onClick={() => setIsPaying(true)} className="mt-3.5 w-full">
                  Take payment
                </Button>
              </>
            ) : (
              <p className="font-semibold text-signed">{describeBalance(invoice)}</p>
            )}
          </SideSection>
          <div className="flex flex-col gap-2.5 *:flex-none max-sm:hidden">
            {printButton}
            {whatsAppButton}
          </div>
          <SideSection>
            <h2 className="mb-2.5 font-semibold">Paper in the printer</h2>
            <ChoiceGroup label="Paper in the printer" options={PAPER_SIZE_OPTIONS} value={size} onChange={chooseSize} />
          </SideSection>
        </div>
      </div>

      <div className="sticky bottom-0 flex gap-2.5 bg-card px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-border)] sm:hidden print:hidden">
        {whatsAppButton}
        {printButton}
      </div>

      {isPaying && <TakePaymentDrawer invoice={invoice} onClose={() => setIsPaying(false)} onSettled={() => setIsPaying(false)} />}
    </div>,
    document.body,
  );
}
