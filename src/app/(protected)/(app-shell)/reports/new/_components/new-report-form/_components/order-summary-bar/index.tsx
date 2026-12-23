'use client';
'use no memo';

import { useController, type Control } from 'react-hook-form';
import { ArrowRight, Loader2, Receipt, UserPlus } from 'lucide-react';
import { NumberField } from '@/components/form/number-field';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { NewReportValues } from '../../new-report-form.schema';
import { PAYMENT_METHODS, PAYMENT_MODES } from './order-summary-bar.constants';

interface OrderSummaryBarProps {
  control: Control<NewReportValues>;
  selectedCount: number;
  totalPrice: number;
  netTotal: number;
  isSubmitting: boolean;
  isRegistered: boolean;
  onRegisterNext: () => void;
}

const optionClassName = (isActive: boolean) =>
  cn(
    'px-2.5 py-1 rounded-md font-semibold transition-colors flex items-center gap-1',
    isActive ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
  );

export function OrderSummaryBar({
  control,
  selectedCount,
  totalPrice,
  netTotal,
  isSubmitting,
  isRegistered,
  onRegisterNext,
}: OrderSummaryBarProps) {
  const { field: paymentMode } = useController({ control, name: 'paymentMode' });
  const { field: paymentMethod } = useController({ control, name: 'paymentMethod' });
  const isPaid = paymentMode.value === 'PAID';

  return (
    <div className="sticky bottom-0 z-30 bg-card border-t border-border p-3.5 sm:p-4 shadow-xl print:hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-4 sm:gap-6 text-xs">
          <div>
            <span className="block font-semibold text-muted-foreground">Tests</span>
            <span className="font-bold text-foreground">{selectedCount}</span>
          </div>
          <div>
            <span className="block font-semibold text-muted-foreground">Price</span>
            <span className="font-mono text-foreground">{formatCurrency(totalPrice)}</span>
          </div>
          <NumberField
            control={control}
            name="discount"
            label="Discount (₹)"
            min={0}
            max={totalPrice}
            placeholder="0"
            disabled={isRegistered || selectedCount === 0}
            className="w-28"
          />
          <div>
            <span className="block font-semibold text-muted-foreground">To collect</span>
            <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">{formatCurrency(netTotal)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {!isRegistered && (
            <div role="group" aria-label="When the patient pays" className="inline-flex rounded-lg border border-border p-0.5 bg-muted/40">
              {PAYMENT_MODES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={paymentMode.value === value}
                  onClick={() => paymentMode.onChange(value)}
                  className={optionClassName(paymentMode.value === value)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {!isRegistered && isPaid && (
            <div role="group" aria-label="Payment method" className="inline-flex rounded-lg border border-border p-0.5 bg-muted/40">
              {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={paymentMethod.value === value}
                  onClick={() => paymentMethod.onChange(value)}
                  className={optionClassName(paymentMethod.value === value)}
                >
                  <Icon className="w-3 h-3" />
                  {label}
                </button>
              ))}
            </div>
          )}

          {isRegistered ? (
            <Button type="button" onClick={onRegisterNext} className="h-9 px-5 text-xs font-semibold gap-1.5">
              <UserPlus className="w-4 h-4" />
              Register Next Patient
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting} className="h-9 px-6 text-xs font-semibold gap-2">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Receipt className="w-4 h-4" />}
              {isSubmitting ? 'Registering…' : isPaid ? `Register & Bill (${formatCurrency(netTotal)})` : 'Register (Pay Later)'}
              {!isSubmitting && <ArrowRight className="w-3.5 h-3.5" />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
