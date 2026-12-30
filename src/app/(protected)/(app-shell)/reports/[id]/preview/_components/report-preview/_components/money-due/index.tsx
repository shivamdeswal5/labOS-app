'use client';

import { useState } from 'react';
import { TakePaymentDrawer } from '@/components/shared/take-payment-drawer';
import { Button } from '@/components/ui/button';
import type { ReportWithDetails } from '@/features/reports/reports.interface';
import { amountDueOf } from '@/lib/amount-due';
import { INVOICE_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { formatCurrency } from '@/lib/formatters';
import { SideSection } from '@/components/layout/side-section';

/** What is left to pay. It never stops anyone from printing or sending. */
export function MoneyDue({ report: { invoice } }: { report: ReportWithDetails }) {
  const [isPaying, setIsPaying] = useState(false);
  if (!invoice) return null;
  const amountDue = amountDueOf(invoice);

  return (
    <SideSection aria-label="Payment" className="flex items-center justify-between gap-3 sm:block">
      <div>
        <p className="text-xl font-semibold tracking-tight">
          {amountDue > 0 ? `${formatCurrency(amountDue)} to collect` : invoice.paymentStatus === 'PAID' ? 'Paid in full' : INVOICE_STATUS_LABELS[invoice.paymentStatus]}
        </p>
        {invoice.payments.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {invoice.payments.map(({ amount, paymentMethod }) => `${formatCurrency(amount)} ${PAYMENT_METHOD_LABELS[paymentMethod]}`).join(', ')}
          </p>
        )}
      </div>
      {amountDue > 0 && (
        <Button type="button" variant="outline" onClick={() => setIsPaying(true)} className="sm:mt-3 sm:w-full">
          Take payment
        </Button>
      )}
      {isPaying && <TakePaymentDrawer invoice={invoice} onClose={() => setIsPaying(false)} onSettled={() => setIsPaying(false)} />}
    </SideSection>
  );
}
