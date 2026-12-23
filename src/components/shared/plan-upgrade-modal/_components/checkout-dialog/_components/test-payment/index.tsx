'use client';

import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import { useSimulatePaymentCapture } from '@/features/subscription/simulate-payment-capture/use-simulate-payment-capture';

interface TestPaymentProps {
  orderId: string;
  onPaid: () => void;
}

/** Stands in for Razorpay on a developer's computer. The backend refuses it in production too. */
export function TestPayment({ orderId, onPaid }: TestPaymentProps) {
  const simulate = useSimulatePaymentCapture();

  return (
    <div className="p-4 space-y-3 rounded-lg border border-dashed border-amber-500 text-sm">
      <p className="font-semibold">Test payment. No money moves.</p>
      <FormError title="The test failed" error={simulate.error} />
      {simulate.data && <p className="text-muted-foreground">{simulate.data.message}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" disabled={simulate.isPending} onClick={() => simulate.mutate({ orderId, action: 'SUCCESS' }, { onSuccess: onPaid })}>
          Payment succeeds
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={simulate.isPending} onClick={() => simulate.mutate({ orderId, action: 'DECLINE' })}>
          Bank refuses
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={simulate.isPending} onClick={() => simulate.mutate({ orderId, action: 'TIMEOUT' })}>
          No answer
        </Button>
      </div>
    </div>
  );
}
