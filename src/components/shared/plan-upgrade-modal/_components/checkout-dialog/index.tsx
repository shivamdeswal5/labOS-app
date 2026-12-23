'use client';

import { useState } from 'react';
import { QueryErrorState, TableSkeleton } from '@/components/shared';
import { Modal } from '@/components/ui/modal';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { BANK_TRANSFER } from '@/config/bank-transfer';
import { usePreviewTransition } from '@/features/subscription/preview-transition/use-preview-transition';
import type { BillingCycle, PlatformPlan, TenantSubscription } from '@/features/subscription/subscription.interface';
import { BankTransferForm } from './_components/bank-transfer-form';
import { OnlinePayment } from './_components/online-payment';
import { OrderSummary } from './_components/order-summary';

const PAYMENT_WAYS = [
  { value: 'online', label: 'UPI, card or net banking' },
  { value: 'transfer', label: 'Bank transfer' },
] as const;

interface CheckoutDialogProps {
  plan: PlatformPlan;
  cycle: BillingCycle;
  subscription: TenantSubscription;
  onClose: () => void;
  onDone: (message: string) => void;
}

/** What the plan costs today, worked out by the server, and the ways to pay it. */
export function CheckoutDialog({ plan, cycle, subscription, onClose, onDone }: CheckoutDialogProps) {
  const { data: preview, isLoading, error, refetch, isFetching } = usePreviewTransition(plan.slug, cycle);
  const [paymentWay, setPaymentWay] = useState<(typeof PAYMENT_WAYS)[number]['value']>('online');

  return (
    <Modal isOpen onClose={onClose} size="lg" title={`Pay for ${plan.name}`}>
      <div className="space-y-4">
        {isLoading && <TableSkeleton rows={3} columns={2} />}
        {error && <QueryErrorState title="The price could not be worked out" error={error} onRetry={refetch} isRetrying={isFetching} />}
        {preview && !preview.allowed && <p className="text-sm text-destructive">{preview.reason ?? 'You cannot move to this plan now.'}</p>}
        {preview?.allowed && (
          <>
            <OrderSummary preview={preview} />
            {BANK_TRANSFER && <SegmentedTabs label="How to pay" tabs={PAYMENT_WAYS} value={paymentWay} onChange={setPaymentWay} />}
            {BANK_TRANSFER && paymentWay === 'transfer' ? (
              <BankTransferForm plan={plan} cycle={cycle} account={BANK_TRANSFER} defaultGstin={subscription.customerGstin} onDone={onDone} />
            ) : (
              <OnlinePayment plan={plan} cycle={cycle} amountInPaise={preview.netAmountInPaise} onDone={onDone} />
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
