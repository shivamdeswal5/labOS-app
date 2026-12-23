'use client';

import { QueryErrorState, TableSkeleton } from '@/components/shared';
import { useListSubscriptionInvoices } from '@/features/subscription/list-subscription-invoices/use-list-subscription-invoices';
import { formatCurrency, formatDate } from '@/lib/formatters';

/** What the lab paid LabOS. The invoice itself is the PDF made by the server; it is never rebuilt here. */
export function PaymentHistory() {
  const { data: invoices, isLoading, error, refetch, isFetching } = useListSubscriptionInvoices();

  return (
    <section className="bg-card rounded-xl border border-border overflow-hidden">
      <h2 className="px-5 py-4 text-sm font-semibold text-foreground border-b border-border">Your payments to LabOS</h2>
      {isLoading && <TableSkeleton rows={3} columns={5} />}
      {error && (
        <QueryErrorState title="Your payments could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} className="m-4" />
      )}
      {invoices?.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No payments yet.</p>}
      {invoices && invoices.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="py-2.5 px-5 font-semibold">Date</th>
                <th className="py-2.5 px-3 font-semibold">Number</th>
                <th className="py-2.5 px-3 font-semibold">For</th>
                <th className="py-2.5 px-3 text-right font-semibold">GST</th>
                <th className="py-2.5 px-3 text-right font-semibold">Total</th>
                <th className="py-2.5 px-5 text-right font-semibold">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="py-3 px-5 whitespace-nowrap">{formatDate(invoice.createdAt)}</td>
                  <td className="py-3 px-3 font-mono text-xs">{invoice.invoiceNumber}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    {formatDate(invoice.billingPeriodStart)} to {formatDate(invoice.billingPeriodEnd)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">{formatCurrency(invoice.taxAmountInr)}</td>
                  <td className="py-3 px-3 text-right font-semibold tabular-nums">{formatCurrency(invoice.amountInr)}</td>
                  <td className="py-3 px-5 text-right">
                    {invoice.pdfUrl ? (
                      <a href={invoice.pdfUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                        Download
                      </a>
                    ) : (
                      <span className="text-muted-foreground">Being prepared</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
