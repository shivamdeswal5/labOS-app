'use client';
'use no memo';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChoiceField } from '@/components/form/choice-field';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { Invoice } from '@/features/billing/billing.interface';
import { useRecordPayment } from '@/features/billing/record-payment/use-record-payment';
import { amountDueOf } from '@/lib/amount-due';
import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_OPTIONS } from '@/lib/billing-labels';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { takePaymentSchema, type TakePaymentValues } from './take-payment-drawer.schema';

interface TakePaymentDrawerProps {
  invoice: Invoice;
  /** Why this opened by itself, e.g. a payment that failed while creating the bill. */
  warning?: string;
  onClose: () => void;
  onSettled: (invoice: Invoice) => void;
}

/** Records money received: all that is due, or a part of it. */
export function TakePaymentDrawer({ invoice, warning, onClose, onSettled }: TakePaymentDrawerProps) {
  const recordPayment = useRecordPayment();
  const amountDue = amountDueOf(invoice);
  const { control, handleSubmit } = useForm<TakePaymentValues>({
    resolver: zodResolver(takePaymentSchema(amountDue)),
    defaultValues: { amount: amountDue, paymentMethod: 'CASH', notes: '' },
  });
  const amount = useWatch({ control, name: 'amount' });

  const save = handleSubmit(({ amount: amountPaid, paymentMethod, notes }) =>
    recordPayment.mutate(
      { invoiceId: invoice.id, payload: { amount: amountPaid, paymentMethod, notes: notes || undefined } },
      { onSuccess: onSettled },
    ),
  );

  return (
    <Drawer isOpen onClose={onClose} title="Take payment" description={`Bill ${invoice.invoiceNumber}`}>
      <form onSubmit={save} noValidate className="space-y-5">
        {warning && (
          <p role="alert" className="rounded-[14px] bg-critical-wash px-4 py-3.5 text-destructive">
            {warning}
          </p>
        )}
        <div>
          <p className="text-4xl font-medium tracking-tight">{formatCurrency(amountDue)}</p>
          <p className="mt-1 text-muted-foreground">
            to collect from {invoice.patientName ?? 'a patient without a name'} for {invoice.testsBilled}
          </p>
          {invoice.payments.map(({ id, amount: paid, paymentMethod, paidAt }) => (
            <p key={id} className="mt-1 text-sm text-muted-foreground">
              {formatCurrency(paid)} paid on {formatDate(paidAt)}, {PAYMENT_METHOD_LABELS[paymentMethod]}
            </p>
          ))}
        </div>
        <NumberField
          control={control}
          name="amount"
          label="Amount paid now (₹)"
          min={0}
          step="any"
          hint={amount > 0 && amount < amountDue ? `${formatCurrency(amountDue - amount)} will still be left to pay` : undefined}
        />
        <ChoiceField control={control} name="paymentMethod" label="Paid by" options={PAYMENT_METHOD_OPTIONS} />
        <TextField control={control} name="notes" label="Note, if needed" placeholder="For example the UPI reference number" />
        <DrawerFoot>
          <FormError title="The payment was not saved" error={recordPayment.error} />
          <Button type="submit" disabled={recordPayment.isPending} className="w-full">
            {recordPayment.isPending ? 'Saving…' : amount > 0 ? `Save, ${formatCurrency(amount)} paid` : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
