'use client';
'use no memo';

import { useController, type Control } from 'react-hook-form';
import { NumberField } from '@/components/form/number-field';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { formatCurrency } from '@/lib/formatters';
import type { NewReportValues } from '../../new-report-form.schema';
import { PAYMENT_METHODS, PAYMENT_MODES } from './payment-choice.constants';

interface PaymentChoiceProps {
  control: Control<NewReportValues>;
  totalPrice: number;
  netTotal: number;
  paidNow: number;
}

/** The discount and total, when the patient pays it, and how. It always says in words what will be collected. */
export function PaymentChoice({ control, totalPrice, netTotal, paidNow }: PaymentChoiceProps) {
  const { field: mode } = useController({ control, name: 'paymentMode' });
  const { field: method } = useController({ control, name: 'paymentMethod' });

  return (
    <div className="space-y-3">
      <NumberField
        control={control}
        name="discount"
        label="Discount (₹)"
        min={0}
        max={totalPrice}
        placeholder="0"
        inputMode="numeric"
        className="grid grid-cols-[1fr_7rem] items-center space-y-0"
        inputClassName="text-right"
      />
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-base font-semibold">Total</span>
        <span className="text-4xl font-medium tracking-tight">{formatCurrency(netTotal)}</span>
      </div>
      <h3 className="font-semibold">When do they pay?</h3>
      <ChoiceGroup label="When they pay" options={PAYMENT_MODES} value={mode.value} onChange={mode.onChange} className="flex-nowrap gap-1.5 *:flex-auto *:px-2" />
      {mode.value === 'ADVANCE' && <NumberField control={control} name="advance" label="Advance (₹)" min={1} max={netTotal} inputMode="numeric" />}
      {mode.value !== 'LATER' && (
        <ChoiceGroup label="How they paid" options={PAYMENT_METHODS} value={method.value} onChange={method.onChange} className="grid grid-cols-3" />
      )}
      <p role="status" className="text-muted-foreground">
        {paidNow > 0 && `${formatCurrency(paidNow)} now. `}
        {netTotal > paidNow ? `${formatCurrency(netTotal - paidNow)} to collect after the report.` : netTotal > 0 && 'Nothing left to collect.'}
      </p>
    </div>
  );
}
