'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormError } from '@/components/form/form-error';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import type { Invoice } from '@/features/billing/billing.interface';
import { useRecordPayment } from '@/features/billing/record-payment/use-record-payment';
import { PAYMENT_METHOD_OPTIONS } from '@/lib/billing-labels';
import { formatCurrency } from '@/lib/formatters';
import { settleBillSchema, type SettleBillValues } from './settle-bill-modal.schema';

interface SettleBillModalProps {
  invoice: Invoice;
  /** Why this dialog opened by itself, e.g. a payment that failed while creating the bill. */
  warning?: string;
  onClose: () => void;
  onSettled: (invoice: Invoice) => void;
}

/** Records that the patient paid everything still due on the bill. */
export function SettleBillModal({ invoice, warning, onClose, onSettled }: SettleBillModalProps) {
  const recordPayment = useRecordPayment();
  const { control, handleSubmit } = useForm<SettleBillValues>({
    resolver: zodResolver(settleBillSchema),
    defaultValues: { paymentMethod: 'UPI', notes: '' },
  });
  const amountDue = Math.max(0, invoice.totalAmount - invoice.paidAmount);

  const submitPayment = handleSubmit(({ paymentMethod, notes }) =>
    recordPayment.mutate(
      { invoiceId: invoice.id, payload: { amount: amountDue, paymentMethod, notes: notes || undefined } },
      { onSuccess: onSettled },
    ),
  );

  return (
    <Modal isOpen onClose={onClose} title="Take payment" description={`Bill ${invoice.invoiceNumber}`}>
      <form onSubmit={submitPayment} noValidate className="space-y-4">
        {warning && (
          <p role="alert" className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
            {warning}
          </p>
        )}
        <div className="flex items-center justify-between gap-3 p-3 bg-muted/40 rounded-lg border border-border">
          <div className="min-w-0 text-xs text-muted-foreground">
            <p className="font-semibold text-sm text-foreground">{invoice.patientName ?? 'Name not recorded'}</p>
            <p className="line-clamp-1">{invoice.testsBilled}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-muted-foreground">Amount due</p>
            <p className="text-xl font-bold font-mono text-foreground">{formatCurrency(amountDue)}</p>
          </div>
        </div>
        <SelectField control={control} name="paymentMethod" label="Paid by" options={PAYMENT_METHOD_OPTIONS} required />
        <TextField control={control} name="notes" label="Reference or note" placeholder="For example the UPI reference number" />
        <FormError title="The payment was not recorded" error={recordPayment.error} />
        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={recordPayment.isPending || amountDue === 0}>
            {recordPayment.isPending ? 'Saving…' : `Record ${formatCurrency(amountDue)}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
