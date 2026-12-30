'use client';

import { useForm, type DefaultValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChoiceField } from '@/components/form/choice-field';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { useCreateExpense } from '@/features/billing/create-expense/use-create-expense';
import { EXPENSE_CATEGORY_OPTIONS, PAYMENT_METHOD_OPTIONS } from '@/lib/billing-labels';
import { todayInIndia } from '@/lib/formatters';
import { expenseSchema, type ExpenseValues } from './expense-drawer.schema';

const emptyExpense = (): DefaultValues<ExpenseValues> => ({ title: '', vendor: '', amount: undefined, paymentMethod: 'CASH', expenseDate: todayInIndia() });

export function ExpenseDrawer({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const createExpense = useCreateExpense();
  const { control, handleSubmit } = useForm<ExpenseValues>({ resolver: zodResolver(expenseSchema), defaultValues: emptyExpense() });
  const save = handleSubmit(({ vendor, ...expense }) => createExpense.mutate({ ...expense, vendor: vendor || undefined }, { onSuccess: onSaved }));

  return (
    <Drawer isOpen onClose={onClose} title="Add spending" isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <TextField control={control} name="title" label="What for" placeholder="For example creatinine reagent" autoComplete="off" />
        <NumberField control={control} name="amount" label="Amount (₹)" min={0} step="any" />
        <ChoiceField control={control} name="category" label="Kind of spending" options={EXPENSE_CATEGORY_OPTIONS} />
        <ChoiceField control={control} name="paymentMethod" label="Paid by" options={PAYMENT_METHOD_OPTIONS} />
        <TextField control={control} name="vendor" label="Paid to, if you want to note it" autoComplete="off" />
        <TextField control={control} name="expenseDate" label="Date" type="date" max={todayInIndia()} />
        <DrawerFoot>
          <FormError title="The spending was not saved" error={createExpense.error} />
          <Button type="submit" disabled={createExpense.isPending} className="w-full">
            {createExpense.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
