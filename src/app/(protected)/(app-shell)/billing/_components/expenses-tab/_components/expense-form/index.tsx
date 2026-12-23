'use client';

import { useForm, type DefaultValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { useCreateExpense } from '@/features/billing/create-expense/use-create-expense';
import { EXPENSE_CATEGORY_OPTIONS, PAYMENT_METHOD_OPTIONS } from '@/lib/billing-labels';
import { todayInIndia } from '@/lib/formatters';
import { expenseSchema, type ExpenseValues } from './expense-form.schema';

const emptyExpense = (): DefaultValues<ExpenseValues> => ({
  category: 'REAGENTS',
  title: '',
  vendor: '',
  amount: undefined,
  paymentMethod: 'NET_BANKING',
  expenseDate: todayInIndia(),
});

export function ExpenseForm() {
  const createExpense = useCreateExpense();
  const { control, handleSubmit, reset } = useForm<ExpenseValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: emptyExpense(),
  });

  const saveExpense = handleSubmit(({ vendor, ...expense }) =>
    createExpense.mutate({ ...expense, vendor: vendor || undefined }, { onSuccess: () => reset(emptyExpense()) }),
  );

  return (
    <form onSubmit={saveExpense} noValidate className="p-4 bg-card rounded-lg border border-border shadow-xs space-y-3">
      <h2 className="text-sm font-semibold text-foreground">Record an expense</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-start">
        <TextField control={control} name="title" label="Spent on" required placeholder="For example creatinine reagent" />
        <NumberField control={control} name="amount" label="Amount (₹)" required min={0} step="any" />
        <SelectField control={control} name="category" label="Category" options={EXPENSE_CATEGORY_OPTIONS} />
        <TextField control={control} name="vendor" label="Paid to" />
        <SelectField control={control} name="paymentMethod" label="Paid by" options={PAYMENT_METHOD_OPTIONS} />
        <TextField control={control} name="expenseDate" label="Date" type="date" required />
      </div>
      <FormError title="The expense was not saved" error={createExpense.error} />
      <Button type="submit" disabled={createExpense.isPending}>
        {createExpense.isPending ? 'Saving…' : 'Save expense'}
      </Button>
    </form>
  );
}
