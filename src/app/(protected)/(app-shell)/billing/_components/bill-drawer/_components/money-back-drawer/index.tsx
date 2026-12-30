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
import { useGiveMoneyBack } from '@/features/billing/give-money-back/use-give-money-back';
import { PAYMENT_METHOD_OPTIONS } from '@/lib/billing-labels';
import { formatCurrency } from '@/lib/formatters';
import { MONEY_BACK_REASONS, moneyBackSchema, type MoneyBackValues } from './money-back-drawer.schema';

const REASON_OPTIONS = MONEY_BACK_REASONS.map((reason) => ({ value: reason, label: reason }));

/** Records money given back. The payment itself stays in the list; nothing is erased. */
export function MoneyBackDrawer({ invoice, onClose, onSaved }: { invoice: Invoice; onClose: () => void; onSaved: () => void }) {
  const giveMoneyBack = useGiveMoneyBack();
  const { control, handleSubmit } = useForm<MoneyBackValues>({
    resolver: zodResolver(moneyBackSchema(invoice.paidAmount)),
    defaultValues: { amount: invoice.paidAmount, paymentMethod: 'CASH', details: '' },
  });
  const amount = useWatch({ control, name: 'amount' });
  const save = handleSubmit(({ reason, details, ...money }) =>
    giveMoneyBack.mutate({ invoiceId: invoice.id, ...money, reason: reason === 'Other' ? details : [reason, details].filter(Boolean).join('. ') }, { onSuccess: onSaved }),
  );

  return (
    <Drawer isOpen onClose={onClose} title="Give money back" description={`${invoice.patientName ?? 'The patient'} has paid ${formatCurrency(invoice.paidAmount)}`} isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <NumberField control={control} name="amount" label="Amount given back (₹)" min={0} step="any" />
        <ChoiceField control={control} name="paymentMethod" label="Given back by" options={PAYMENT_METHOD_OPTIONS} />
        <ChoiceField control={control} name="reason" label="Why" options={REASON_OPTIONS} />
        <TextField control={control} name="details" label="Note" autoComplete="off" />
        <p className="text-muted-foreground">This closes the bill. Nothing more is asked from the patient.</p>
        <DrawerFoot>
          <FormError title="This was not saved" error={giveMoneyBack.error} />
          <Button type="submit" variant="destructive" disabled={giveMoneyBack.isPending} className="w-full">
            {giveMoneyBack.isPending ? 'Saving…' : amount > 0 ? `Give back ${formatCurrency(amount)}` : 'Give back'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
