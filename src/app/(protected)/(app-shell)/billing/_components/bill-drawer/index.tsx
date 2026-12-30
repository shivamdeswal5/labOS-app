'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Printer } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { InvoiceReceiptModal } from '@/components/shared/invoice-receipt-modal';
import { TakePaymentDrawer } from '@/components/shared/take-payment-drawer';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { SumList } from '@/components/ui/sum-list';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import type { Invoice } from '@/features/billing/billing.interface';
import { useGetInvoice } from '@/features/billing/get-invoice/use-get-invoice';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { amountDueOf } from '@/lib/amount-due';
import { formatDate } from '@/lib/formatters';
import { formatPhone } from '@/lib/phone';
import { whatsAppLink } from '@/lib/whatsapp-link';
import { describeBalance, toBillLines, toBillMessage, toPaymentLines } from './bill-drawer.formatter';
import { MoneyBackDrawer } from './_components/money-back-drawer';

interface BillDrawerProps {
  invoiceId: string;
  /** The bill as the list has it. */
  listed?: Invoice;
  startsWithPayment?: boolean;
  /** Why this opened by itself, e.g. a payment that failed while creating the bill. */
  warning?: string;
  onClose: () => void;
}

/** One bill: what was done, what was paid, and the next step. */
export function BillDrawer({ invoiceId, listed, startsWithPayment, warning, onClose }: BillDrawerProps) {
  const { data: lab } = useGetLab();
  const [step, setStep] = useState<'BILL' | 'PAY' | 'MONEY_BACK' | 'PRINT'>(startsWithPayment ? 'PAY' : 'BILL');
  const { data: invoice, error, refetch, isFetching } = useGetInvoice(invoiceId, listed);
  const showBill = () => setStep('BILL');

  if (!invoice) {
    return (
      <Drawer isOpen onClose={onClose} title="Bill" isFullOnPhone>
        {error ? (
          <QueryErrorState title="The bill could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        ) : (
          <div role="status" aria-label="Loading the bill" className="space-y-4">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-8" />
            ))}
          </div>
        )}
      </Drawer>
    );
  }
  if (step === 'PAY') return <TakePaymentDrawer invoice={invoice} warning={warning} onClose={showBill} onSettled={showBill} />;
  if (step === 'MONEY_BACK') return <MoneyBackDrawer invoice={invoice} onClose={showBill} onSaved={showBill} />;
  if (step === 'PRINT') return <InvoiceReceiptModal isOpen invoice={invoice} onClose={showBill} />;

  const { patientName, patientPhone, reportId, reportNumber, isReportSigned, createdAt, invoiceNumber } = invoice;
  const isDue = amountDueOf(invoice) > 0;
  return (
    <Drawer
      isOpen
      onClose={onClose}
      title={patientName ?? 'Name not recorded'}
      description={[patientPhone && formatPhone(patientPhone), `Bill ${invoiceNumber}`, reportNumber && `Report ${reportNumber}`, formatDate(createdAt)].filter(Boolean).join(', ')}
      isFullOnPhone
    >
      <div className="space-y-6 pt-1">
        <SumList lines={toBillLines(invoice)} />
        {invoice.payments.length > 0 && (
          <section>
            <h3 className="mb-2 font-semibold">Payments</h3>
            <SumList lines={toPaymentLines(invoice)} />
          </section>
        )}
        <p role="status" className={isDue ? 'rounded-[14px] bg-caution-wash px-4 py-3.5 font-semibold text-caution' : 'rounded-[14px] bg-signed-wash px-4 py-3.5 font-semibold text-signed'}>
          {describeBalance(invoice)}
        </p>
        <div className="flex flex-wrap gap-2">
          {reportId && (
            <Button asChild variant="outline">
              <Link href={isReportSigned ? `/reports/${reportId}/preview?from=billing` : `/reports/${reportId}/entry`}>{isReportSigned ? 'Open report' : 'Open results'}</Link>
            </Button>
          )}
          {patientPhone && (
            <Button asChild variant="outline">
              <a href={whatsAppLink(patientPhone, toBillMessage(invoice, lab?.name))} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4.5" />
                WhatsApp
              </a>
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => setStep('PRINT')}>
            <Printer className="size-4.5" />
            Print bill
          </Button>
        </div>
        {invoice.paidAmount > 0 && (
          <Button type="button" variant="link" onClick={() => setStep('MONEY_BACK')} className="px-0">
            Give money back
          </Button>
        )}
        {isDue && (
          <DrawerFoot>
            <Button type="button" onClick={() => setStep('PAY')} className="w-full">
              Take payment
            </Button>
          </DrawerFoot>
        )}
      </div>
    </Drawer>
  );
}
