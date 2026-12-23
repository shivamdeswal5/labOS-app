import type { TransitionPreviewResponse } from '@/features/subscription/preview-transition/preview-transition.interface';
import { formatCurrency } from '@/lib/formatters';

interface OrderSummaryProps {
  preview: TransitionPreviewResponse;
}

export function OrderSummary({ preview }: OrderSummaryProps) {
  const { targetPlan, grossAmountInPaise, prorationCreditInPaise, taxGstInPaise, netAmountInPaise } = preview;
  const lines = [
    { label: `${targetPlan.name}, one ${targetPlan.billingCycle === 'YEARLY' ? 'year' : 'month'}`, paise: grossAmountInPaise },
    { label: 'Unused days of your current plan', paise: -prorationCreditInPaise },
    { label: 'GST (18%)', paise: taxGstInPaise },
  ].filter(({ paise }) => paise !== 0);

  return (
    <dl className="p-4 space-y-2 rounded-lg border border-border bg-muted/40 text-sm">
      {lines.map(({ label, paise }) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="tabular-nums">{formatCurrency(paise / 100)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 pt-2 border-t border-border font-bold">
        <dt>To pay today</dt>
        <dd className="tabular-nums">{formatCurrency(netAmountInPaise / 100)}</dd>
      </div>
    </dl>
  );
}
