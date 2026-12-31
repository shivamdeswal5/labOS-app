'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import type { BANK_TRANSFER } from '@/config/bank-transfer';
import { useCreateOrder } from '@/features/subscription/create-order/use-create-order';
import type { BillingCycle, PlatformPlan } from '@/features/subscription/subscription.interface';
import { useSubmitOfflinePayment } from '@/features/subscription/submit-offline-payment/use-submit-offline-payment';
import { bankTransferSchema, type BankTransferValues } from './bank-transfer-form.schema';

interface BankTransferFormProps {
  plan: PlatformPlan;
  cycle: BillingCycle;
  account: NonNullable<typeof BANK_TRANSFER>;
  defaultGstin: string | null | undefined;
  onDone: (message: string) => void;
}

/** The lab transfers the money first, then reports the bank's reference number for Pathiq to check. */
export function BankTransferForm({ plan, cycle, account, defaultGstin, onDone }: BankTransferFormProps) {
  const createOrder = useCreateOrder();
  const submitPayment = useSubmitOfflinePayment();
  const { control, handleSubmit } = useForm<BankTransferValues>({
    resolver: zodResolver(bankTransferSchema),
    defaultValues: { utrNumber: '', gstin: defaultGstin ?? '', notes: '' },
  });

  const report = useMutation({
    mutationFn: async ({ utrNumber, gstin, notes }: BankTransferValues) => {
      // A second try after a failure uses the same order.
      const { orderId } = createOrder.data ?? (await createOrder.mutateAsync({ planSlug: plan.slug, planId: plan.id, billingCycle: cycle }));
      return submitPayment.mutateAsync({ orderId, utrNumber, notes: [notes, gstin && `GSTIN: ${gstin}`].filter(Boolean).join(' | ') || undefined });
    },
    onSuccess: () => onDone('Thank you. We check the transfer with the bank and then start your plan.'),
  });

  const details = [
    { label: 'Name', value: account.accountName },
    { label: 'Bank', value: account.bankName },
    { label: 'Account number', value: account.accountNumber },
    { label: 'IFSC', value: account.ifsc },
  ];

  return (
    <form onSubmit={handleSubmit((values) => report.mutate(values))} noValidate className="space-y-4">
      <dl className="grid grid-cols-2 gap-3 p-4 rounded-lg border border-border text-sm">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-semibold select-all">{value}</dd>
          </div>
        ))}
      </dl>
      <TextField
        control={control}
        name="utrNumber"
        label="Reference number (UTR) of your transfer"
        required
        inputMode="numeric"
        hint="12 digits, on your bank's confirmation."
      />
      <TextField control={control} name="gstin" label="Your lab's GSTIN" hint="Only if your lab is registered for GST." />
      <TextField control={control} name="notes" label="Note" hint="Optional, for example which account you paid from." />
      <FormError title="Your transfer was not recorded" error={report.error} />
      <Button type="submit" disabled={report.isPending} className="w-full">
        {report.isPending ? 'Sending…' : 'I have transferred the money'}
      </Button>
    </form>
  );
}
