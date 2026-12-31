'use client';

import { Printer } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Invoice } from '@/features/billing/billing.interface';
import { useGetInvoice } from '@/features/billing/get-invoice/use-get-invoice';
import { amountDueOf } from '@/lib/amount-due';
import { INVOICE_STATUS_LABELS } from '@/lib/billing-labels';
import { formatCurrency } from '@/lib/formatters';

/** The bill as it is now: a payment taken from the printed bill shows here too, so nobody collects it twice. */
export function RegisteredBill({ invoice: registered, onPrint }: { invoice: Invoice; onPrint: () => void }) {
  const { data: invoice = registered } = useGetInvoice(registered.id, registered);
  const { totalAmount, paidAmount, paymentStatus, invoiceNumber } = invoice;
  const due = amountDueOf(invoice);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
      <div>
        <p className="flex items-center gap-2 font-semibold">
          {formatCurrency(totalAmount)}
          <Badge variant={paymentStatus === 'PAID' ? 'success' : 'warning'}>{INVOICE_STATUS_LABELS[paymentStatus]}</Badge>
        </p>
        <p className="text-muted-foreground">
          Bill {invoiceNumber}
          {paidAmount > 0 && due > 0 && `, ${formatCurrency(due)} left to pay`}
        </p>
      </div>
      <Button type="button" variant="outline" onClick={onPrint}>
        <Printer className="size-4.5" />
        {due > 0 ? 'Print bill' : 'Print receipt'}
      </Button>
    </div>
  );
}
