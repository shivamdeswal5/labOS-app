'use client';

import { QueryErrorState } from '@/components/shared';
import { Skeleton } from '@/components/ui/skeleton';
import { useListSubscriptionInvoices } from '@/features/subscription/list-subscription-invoices/use-list-subscription-invoices';
import { formatCurrency, formatDate } from '@/lib/formatters';

/** What the lab paid Pathiq. The invoice itself is the PDF made by the server; it is never rebuilt here. */
export function PaymentHistory() {
  const { data: invoices, isLoading, error, refetch, isFetching } = useListSubscriptionInvoices();

  return (
    <section>
      <h2 className="mb-1.5 text-xl font-semibold tracking-tight">Your payments to Pathiq</h2>
      {isLoading && <Skeleton className="h-11" />}
      {error && <QueryErrorState title="Your payments could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {invoices?.length === 0 && <p className="text-muted-foreground">No payments yet.</p>}
      <ul className="divide-y divide-line">
        {invoices?.map(({ id, invoiceNumber, createdAt, billingPeriodStart, billingPeriodEnd, taxAmountInr, amountInr, pdfUrl }) => (
          <li key={id} className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
            <span className="min-w-0 flex-[1_1_220px]">
              <span className="block font-semibold">
                {formatDate(createdAt)}, {invoiceNumber}
              </span>
              <span className="block text-sm text-muted-foreground">
                For {formatDate(billingPeriodStart)} to {formatDate(billingPeriodEnd)}
              </span>
            </span>
            <span className="text-right">
              <span className="block font-semibold">{formatCurrency(amountInr)}</span>
              <span className="block text-sm text-muted-foreground">with {formatCurrency(taxAmountInr)} GST</span>
            </span>
            {pdfUrl ? (
              <a href={pdfUrl} target="_blank" rel="noreferrer" className="flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
                Invoice
              </a>
            ) : (
              <span className="text-sm text-muted-foreground">Invoice is being made</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
