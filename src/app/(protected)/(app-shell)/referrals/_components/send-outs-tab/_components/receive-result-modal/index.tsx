'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import type { OutsourcedTest } from '@/features/referrals/referrals.interface';
import { useUpdateOutsourcedStatus } from '@/features/referrals/update-outsourced-status/use-update-outsourced-status';
import { receiveResultSchema, type ReceiveResultValues } from './receive-result-modal.schema';

interface ReceiveResultModalProps {
  test: OutsourcedTest;
  onClose: () => void;
}

export function ReceiveResultModal({ test, onClose }: ReceiveResultModalProps) {
  const updateStatus = useUpdateOutsourcedStatus();
  const { control, handleSubmit } = useForm<ReceiveResultValues>({
    resolver: zodResolver(receiveResultSchema),
    defaultValues: {
      resultSummary: test.resultSummary ?? '',
      referenceLabReportId: test.referenceLabReportId ?? '',
      cost: test.cost ?? undefined,
    },
  });

  const saveResult = handleSubmit((values) =>
    updateStatus.mutate({ id: test.id, dto: { status: 'RECEIVED', ...values } }, { onSuccess: onClose }),
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Result of ${test.testName}`}
      description={`${test.patientName} · ${test.reportNumber} · done by ${test.referenceLabName}`}
      size="lg"
    >
      <form onSubmit={saveResult} noValidate className="space-y-4">
        <TextareaField
          control={control}
          name="resultSummary"
          label="Result"
          rows={5}
          placeholder="Value, unit, normal range and method, as on their report"
          hint={`Printed on the patient's report, marked as done by ${test.referenceLabName}.`}
          required
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField control={control} name="referenceLabReportId" label="Number on their report" />
          <NumberField control={control} name="cost" label="Cost to you (₹)" min={0} />
        </div>
        <FormError title="The result was not saved" error={updateStatus.error} />
        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={updateStatus.isPending}>
            {updateStatus.isPending ? 'Saving…' : 'Save result'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
