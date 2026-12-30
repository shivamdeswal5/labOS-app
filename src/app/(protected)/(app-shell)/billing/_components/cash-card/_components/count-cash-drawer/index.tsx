'use client';
'use no memo';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { SumList } from '@/components/ui/sum-list';
import type { CashBook } from '@/features/billing/get-cash-book/get-cash-book.interface';
import { useRecordCashCount } from '@/features/billing/record-cash-count/use-record-cash-count';
import { describeDifference } from '../../../../cash-book.formatter';

const MESSAGE = { invalid_type_error: 'Type how much is in the drawer', required_error: 'Type how much is in the drawer' };
const amount = z.number(MESSAGE).min(0, 'The amount cannot be negative').max(9_999_999, 'The amount is too large');
const cashCountSchema = z.object({ openingAmount: amount, countedAmount: amount });
type CashCountValues = z.infer<typeof cashCountSchema>;

/** The person counts first and then sees the difference. */
export function CountCashDrawer({ drawer, onClose }: { drawer: CashBook['drawer']; onClose: () => void }) {
  const recordCashCount = useRecordCashCount();
  const { control, handleSubmit } = useForm<CashCountValues>({
    resolver: zodResolver(cashCountSchema),
    defaultValues: { openingAmount: drawer.openingAmount, countedAmount: undefined },
  });
  const [openingAmount = 0, countedAmount] = useWatch({ control, name: ['openingAmount', 'countedAmount'] });
  const expectedAmount = openingAmount + drawer.received - drawer.spent;
  const save = handleSubmit((values) => recordCashCount.mutate(values, { onSuccess: onClose }));

  return (
    <Drawer isOpen onClose={onClose} title="Count the cash" isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <NumberField control={control} name="openingAmount" label="In the drawer this morning (₹)" min={0} step="any" />
        <SumList
          lines={[
            { label: 'Received in cash today', amount: drawer.received },
            { label: 'Spent in cash today', amount: -drawer.spent },
            { label: 'Should be there', amount: expectedAmount, isTotal: true },
          ]}
        />
        <NumberField control={control} name="countedAmount" label="In the drawer now (₹)" min={0} step="any" />
        {countedAmount !== undefined && !Number.isNaN(countedAmount) && (
          <p role="status" className="rounded-[14px] bg-secondary px-4 py-3.5 font-semibold">
            {describeDifference(countedAmount, expectedAmount)}
          </p>
        )}
        <DrawerFoot>
          <FormError title="The count was not saved" error={recordCashCount.error} />
          <Button type="submit" disabled={recordCashCount.isPending} className="w-full">
            {recordCashCount.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
