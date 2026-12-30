'use client';
'use no memo';

import { useState } from 'react';
import { useController, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { LoadErrors } from '@/components/shared/load-errors';
import { PatientSearch } from '@/components/shared/patient-search';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { describeFailure } from '@/config/api-error';
import type { Invoice } from '@/features/billing/billing.interface';
import { useCreateInvoice } from '@/features/billing/create-invoice/use-create-invoice';
import { useRecordPayment } from '@/features/billing/record-payment/use-record-payment';
import { useListOfferedPanels } from '@/features/panels/list-panels/use-list-offered-panels';
import { PAYMENT_METHOD_OPTIONS } from '@/lib/billing-labels';
import { formatCurrency } from '@/lib/formatters';
import { newInvoiceSchema, subtotalOf, type NewInvoiceValues } from './new-invoice-modal.schema';

interface NewInvoiceModalProps {
  onClose: () => void;
  onCreated: () => void;
  onPaid: (invoice: Invoice) => void;
  /** The bill exists although its payment failed: saying only "failed" would make staff create it twice. */
  onPaymentFailed: (invoice: Invoice, reason: string) => void;
}

const PAYMENT_MODE_OPTIONS = [
  { value: 'PAY_LATER', label: 'Patient pays later' },
  { value: 'PAID', label: 'Paid in full now' },
];

/** A bill that is not tied to a new sample, for example for a repeat print or a visit charge. */
export function NewInvoiceModal({ onClose, onCreated, onPaid, onPaymentFailed }: NewInvoiceModalProps) {
  const { data: panels = [], error: panelsError } = useListOfferedPanels();
  const createInvoice = useCreateInvoice();
  const recordPayment = useRecordPayment();
  const [panelId, setPanelId] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<NewInvoiceValues>({
    resolver: zodResolver(newInvoiceSchema),
    defaultValues: { patient: null, items: [], discount: undefined, paymentMode: 'PAY_LATER', paymentMethod: 'UPI', notes: '' },
  });
  const { field: patientField, fieldState: patientState } = useController({ control, name: 'patient' });
  const { fields: itemFields, append, remove } = useFieldArray({ control, name: 'items' });
  const [items, discount = 0, paymentMode] = useWatch({ control, name: ['items', 'discount', 'paymentMode'] });

  const total = Math.max(0, subtotalOf(items) - discount);
  const itemsError = errors.items?.root?.message ?? errors.items?.message;
  const isSubmitting = createInvoice.isPending || recordPayment.isPending;

  const saveInvoice = handleSubmit(async (values) => {
    if (!values.patient) return;
    const invoice = await createInvoice
      .mutateAsync({
        patientId: values.patient.id,
        items: values.items,
        discount: values.discount ?? 0,
        notes: values.notes || undefined,
      })
      .catch(() => null); // Shown from createInvoice.error below.
    if (!invoice) return;
    if (values.paymentMode === 'PAY_LATER' || invoice.totalAmount <= 0) return onCreated();

    try {
      const payload = { amount: invoice.totalAmount, paymentMethod: values.paymentMethod };
      onPaid(await recordPayment.mutateAsync({ invoiceId: invoice.id, payload }));
    } catch (error) {
      onPaymentFailed({ ...invoice, patientName: values.patient.name }, describeFailure('The payment was not recorded', error as Error));
    }
  });

  const addPanel = (id: string) => {
    const panel = panels.find((candidate) => candidate.id === id);
    if (panel) append({ description: panel.name, unitPrice: panel.price });
    setPanelId('');
  };

  return (
    <Modal isOpen onClose={onClose} title="New patient bill" size="2xl">
      <form onSubmit={saveInvoice} noValidate className="space-y-5">
        <LoadErrors errors={[panelsError]} />

        <section className="space-y-1.5">
          <h3 className="text-sm font-semibold text-muted-foreground">
            Patient <span className="text-destructive">*</span>
          </h3>
          {patientField.value ? (
            <div className="flex items-center justify-between gap-2 p-2.5 bg-muted/30 border border-input rounded-md text-sm">
              <span>
                <span className="font-semibold">{patientField.value.name}</span>{' '}
                <span className="text-sm text-muted-foreground">{patientField.value.patientNumber}</span>
              </span>
              <Button type="button" variant="link" size="sm" onClick={() => patientField.onChange(null)}>
                Change
              </Button>
            </div>
          ) : (
            <PatientSearch onSelect={patientField.onChange} noMatchHint="New patients are added when you register a sample." />
          )}
          {patientState.error && (
            <p role="alert" className="text-sm text-destructive">
              {patientState.error.message}
            </p>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground">
            Billed items <span className="text-destructive">*</span>
          </h3>
          {itemFields.map((item, index) => (
            <div key={item.id} className="flex items-end gap-2">
              <TextField control={control} name={`items.${index}.description`} label="Description" className="flex-1" />
              <NumberField control={control} name={`items.${index}.unitPrice`} label="Price (₹)" min={0} className="w-28" />
              <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} aria-label="Remove item">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="Add a test from your price list"
              value={panelId}
              onChange={(event) => addPanel(event.target.value)}
              className="sm:w-auto"
            >
              <option value="">Add a test from your price list…</option>
              {panels.map((panel) => (
                <option key={panel.id} value={panel.id}>
                  {panel.name} ({formatCurrency(panel.price)})
                </option>
              ))}
            </Select>
            <Button type="button" variant="outline" onClick={() => append({ description: '', unitPrice: 0 })} className="gap-1.5 text-sm">
              <Plus className="w-3.5 h-3.5" />
              Add another charge
            </Button>
          </div>
          {itemsError && (
            <p role="alert" className="text-sm text-destructive">
              {itemsError}
            </p>
          )}
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
          <SelectField control={control} name="paymentMode" label="Payment" options={PAYMENT_MODE_OPTIONS} />
          {paymentMode === 'PAID' && (
            <SelectField control={control} name="paymentMethod" label="Paid by" options={PAYMENT_METHOD_OPTIONS} />
          )}
          <NumberField control={control} name="discount" label="Discount (₹)" min={0} />
          <TextField control={control} name="notes" label="Note" />
        </section>

        <FormError title="The bill was not saved" error={createInvoice.error} />
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground">
            To pay <span className="ml-1 font-bold text-lg text-foreground">{formatCurrency(total)}</span>
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Create bill'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
