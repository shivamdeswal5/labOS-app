'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useCreateOrder } from '@/features/subscription/create-order/use-create-order';
import type { BillingCycle, PlatformPlan } from '@/features/subscription/subscription.interface';
import { subscriptionQueryKeys } from '@/features/subscription/subscription.query-keys';
import { formatCurrency } from '@/lib/formatters';
import { openRazorpayCheckout } from '@/lib/razorpay-checkout';
import { useAuthContext } from '@/providers/auth-provider';
import { TestPayment } from '../test-payment';

const PAID_MESSAGE = 'Your payment went through. Your plan starts as soon as the bank confirms it, usually within a minute.';

/** Orders made without real Razorpay keys. They can only be paid with the test payment below, on a developer's computer. */
const isTestOrder = ({ keyId, orderId }: { keyId: string; orderId: string }) =>
  !keyId || keyId.includes('placeholder') || orderId.startsWith('order_sim_');

interface OnlinePaymentProps {
  plan: PlatformPlan;
  cycle: BillingCycle;
  amountInPaise: number;
  onDone: (message: string) => void;
}

export function OnlinePayment({ plan, cycle, amountInPaise, onDone }: OnlinePaymentProps) {
  const queryClient = useQueryClient();
  const { user } = useAuthContext();
  const { data: lab } = useGetLab();
  const createOrder = useCreateOrder();
  const [testOrderId, setTestOrderId] = useState<string | null>(null);

  const finish = (message: string) => {
    void queryClient.invalidateQueries({ queryKey: subscriptionQueryKeys.all });
    onDone(message);
  };

  const pay = useMutation({
    mutationFn: async () => {
      const order = await createOrder.mutateAsync({ planSlug: plan.slug, planId: plan.id, billingCycle: cycle });
      if (order.alreadyFulfilled) {
        finish('This plan is already paid.');
        return;
      }
      if (isTestOrder(order)) {
        if (process.env.NODE_ENV === 'production') throw new Error('Online payment is not set up yet. Please contact Pathiq.');
        setTestOrderId(order.orderId);
        return;
      }
      await openRazorpayCheckout({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Pathiq',
        description: `${plan.name}, paid every ${cycle === 'YEARLY' ? 'year' : 'month'}`,
        order_id: order.orderId,
        prefill: { name: lab?.name, email: user?.email, contact: lab?.phoneNumbers[0] },
        handler: () => finish(PAID_MESSAGE),
      });
    },
  });

  if (testOrderId) return <TestPayment orderId={testOrderId} onPaid={() => finish(PAID_MESSAGE)} />;

  return (
    <div className="space-y-3">
      <FormError title="The payment did not start" error={pay.error} />
      <Button type="button" onClick={() => pay.mutate()} disabled={pay.isPending} className="w-full">
        {pay.isPending ? 'Opening the payment…' : `Pay ${formatCurrency(amountInPaise / 100)}`}
      </Button>
    </div>
  );
}
