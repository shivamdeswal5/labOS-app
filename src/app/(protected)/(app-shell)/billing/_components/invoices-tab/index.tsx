'use client';

import { useState } from 'react';
import { ArrowDownToLine, Receipt } from 'lucide-react';
import { EmptyState, QueryErrorState, TablePagination, TableSkeleton } from '@/components/shared';
import { InvoiceReceiptModal } from '@/components/shared/invoice-receipt-modal';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { Select } from '@/components/ui/select';
import type { Invoice } from '@/features/billing/billing.interface';
import { useListInvoices } from '@/features/billing/list-invoices/use-list-invoices';
import { useSearchParam } from '@/hooks/use-search-param';
import { useTablePage } from '@/hooks/use-table-page';
import { useURLState } from '@/hooks/use-url-state';
import { INVOICE_STATUS_LABELS, PAYMENT_METHOD_LABELS, PAYMENT_METHOD_OPTIONS } from '@/lib/billing-labels';
import { exportToCsv } from '@/lib/csv-exporter';
import { formatDateTime, todayInIndia } from '@/lib/formatters';
import { filterInvoices, type InvoiceStatusFilter } from './filter-invoices';
import { InvoiceTable } from './_components/invoice-table';
import { NewInvoiceModal } from './_components/new-invoice-modal';
import { SettleBillModal } from './_components/settle-bill-modal';

const STATUS_FILTERS: { value: InvoiceStatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PAID', label: 'Paid' },
  { value: 'PENDING', label: 'Payment due' },
];

function exportInvoices(invoices: Invoice[]) {
  exportToCsv({
    filename: `patient-bills-${todayInIndia()}`,
    headers: ['Bill number', 'Date', 'Patient', 'Patient number', 'Tests', 'Total (INR)', 'Paid (INR)', 'Payment method', 'Status'],
    rows: invoices.map((invoice) => [
      invoice.invoiceNumber,
      formatDateTime(invoice.createdAt),
      invoice.patientName,
      invoice.patientMrn,
      invoice.testsBilled,
      invoice.totalAmount,
      invoice.paidAmount,
      invoice.paymentMethod && PAYMENT_METHOD_LABELS[invoice.paymentMethod],
      INVOICE_STATUS_LABELS[invoice.paymentStatus],
    ]),
  });
}

/** Every patient bill: search, take a payment, print the receipt. */
export function InvoicesTab() {
  const { data: invoices = [], isLoading, error, refetch, isFetching } = useListInvoices();
  const { getParam, setParams } = useURLState();
  const [search, setSearch] = useSearchParam();
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
  const [invoiceToSettle, setInvoiceToSettle] = useState<{ invoice: Invoice; warning?: string } | null>(null);
  const [receiptInvoice, setReceiptInvoice] = useState<Invoice | null>(null);

  const status = STATUS_FILTERS.find((option) => option.value === getParam('status'))?.value ?? 'ALL';
  const method = PAYMENT_METHOD_OPTIONS.find((option) => option.value === getParam('method'))?.value ?? null;
  const matchingInvoices = filterInvoices(invoices, { search, status, method });
  const visibleInvoices = useTablePage(matchingInvoices);

  return (
    <div className="space-y-4">
      <div className="p-3 bg-card rounded-lg border border-border flex flex-wrap items-center gap-3 shadow-xs">
        <SearchInput
          value={search}
          onChange={setSearch}
          label="Search bills"
          placeholder="Search by bill number, patient, phone or test"
          className="flex-1 min-w-56 max-w-md"
        />
        <SegmentedTabs
          label="Payment status"
          tabs={STATUS_FILTERS}
          value={status}
          onChange={(next) => setParams({ status: next === 'ALL' ? null : next, page: null })}
        />
        <Select
          aria-label="Payment method"
          value={method ?? ''}
          onChange={(event) => setParams({ method: event.target.value, page: null })}
          className="w-auto"
        >
          <option value="">All payment methods</option>
          {PAYMENT_METHOD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <div className="flex items-center gap-2 sm:ml-auto">
          <Button
            type="button"
            variant="outline"
            onClick={() => exportInvoices(matchingInvoices)}
            disabled={matchingInvoices.length === 0}
            className="gap-1.5 text-xs"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button type="button" onClick={() => setIsNewInvoiceOpen(true)} className="gap-1.5 text-xs">
            <Receipt className="w-3.5 h-3.5" />
            New bill
          </Button>
        </div>
      </div>

      {error && <QueryErrorState title="The bills could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />}
      {isLoading && <TableSkeleton columns={7} />}
      {!isLoading && matchingInvoices.length > 0 && (
        <>
          <InvoiceTable
            invoices={visibleInvoices}
            onViewReceipt={setReceiptInvoice}
            onSettle={(invoice) => setInvoiceToSettle({ invoice })}
          />
          <TablePagination totalCount={matchingInvoices.length} />
        </>
      )}
      {!isLoading && !error && matchingInvoices.length === 0 && (
        <EmptyState
          icon={Receipt}
          title={invoices.length === 0 ? 'No bills yet' : 'No bill matches your search'}
          description={
            invoices.length === 0
              ? 'A bill is created when you register a sample. You can also create one here.'
              : 'Change the search or the filters.'
          }
        />
      )}

      {isNewInvoiceOpen && (
        <NewInvoiceModal
          onClose={() => setIsNewInvoiceOpen(false)}
          onCreated={() => setIsNewInvoiceOpen(false)}
          onPaid={(invoice) => {
            setIsNewInvoiceOpen(false);
            setReceiptInvoice(invoice);
          }}
          onPaymentFailed={(invoice, reason) => {
            setIsNewInvoiceOpen(false);
            setInvoiceToSettle({
              invoice,
              warning: `Bill ${invoice.invoiceNumber} was created, but the payment was not recorded: ${reason} Record it here; do not create the bill again.`,
            });
          }}
        />
      )}
      {invoiceToSettle && (
        <SettleBillModal
          invoice={invoiceToSettle.invoice}
          warning={invoiceToSettle.warning}
          onClose={() => setInvoiceToSettle(null)}
          onSettled={(invoice) => {
            setInvoiceToSettle(null);
            setReceiptInvoice(invoice);
          }}
        />
      )}
      {receiptInvoice && <InvoiceReceiptModal isOpen invoice={receiptInvoice} onClose={() => setReceiptInvoice(null)} />}
    </div>
  );
}
