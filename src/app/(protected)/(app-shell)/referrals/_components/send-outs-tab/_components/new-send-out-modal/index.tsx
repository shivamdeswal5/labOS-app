'use client';

import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useCreateOutsourcedTest } from '@/features/referrals/create-outsourced-test/use-create-outsourced-test';
import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import { REFERENCE_LAB_SUGGESTIONS, TEST_SUGGESTIONS } from './new-send-out-modal.constants';
import { rulesFor } from '@/lib/report-status';
import { newSendOutSchema, type NewSendOutValues } from './new-send-out-modal.schema';

export function NewSendOutModal({ onClose }: { onClose: () => void }) {
  const { data: reports = [], isLoading, error: reportsError } = useListReports();
  const createOutsourcedTest = useCreateOutsourcedTest();
  const listId = useId();
  const { control, handleSubmit } = useForm<NewSendOutValues>({
    resolver: zodResolver(newSendOutSchema),
    // No report is chosen in advance, so a test is never recorded for the wrong patient.
    defaultValues: { reportId: '', testName: '', referenceLabName: '', courierName: '', courierTrackingNumber: '', cost: undefined, notes: '' },
  });

  // A signed report is final, so nothing more can be added to it.
  const reportOptions = reports
    .filter((report) => !rulesFor(report).isSigned)
    .map((report) => ({ value: report.id, label: `${report.patient?.name ?? 'Unknown patient'}, ${report.reportNumber}` }));

  const saveSendOut = handleSubmit((values) =>
    createOutsourcedTest.mutate(
      {
        reportId: values.reportId,
        testName: values.testName,
        referenceLabName: values.referenceLabName,
        cost: values.cost,
        notes: values.notes || undefined,
        courierName: values.courierName || undefined,
        courierTrackingNumber: values.courierTrackingNumber || undefined,
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <Modal isOpen onClose={onClose} title="Send a test to another lab" size="lg">
      <form onSubmit={saveSendOut} noValidate className="space-y-4">
        <LoadErrors errors={[reportsError]} />
        <SelectField
          control={control}
          name="reportId"
          label="Patient"
          options={reportOptions}
          placeholder={isLoading ? 'Loading…' : 'Choose a patient…'}
          hint="Patients whose report is not signed yet"
          required
        />
        <TextField control={control} name="testName" label="Test" list={`${listId}-tests`} autoComplete="off" required />
        <TextField control={control} name="referenceLabName" label="Sent to" list={`${listId}-labs`} autoComplete="off" required />
        <datalist id={`${listId}-tests`}>
          {TEST_SUGGESTIONS.map((test) => (
            <option key={test} value={test} />
          ))}
        </datalist>
        <datalist id={`${listId}-labs`}>
          {REFERENCE_LAB_SUGGESTIONS.map((lab) => (
            <option key={lab} value={lab} />
          ))}
        </datalist>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TextField control={control} name="courierName" label="Courier" />
          <TextField control={control} name="courierTrackingNumber" label="Tracking number" />
          <NumberField control={control} name="cost" label="Cost to you (₹)" min={0} />
        </div>
        <TextareaField control={control} name="notes" label="Notes" rows={2} hint="For your staff only. Not printed on the report." />
        <FormError title="The test was not saved" error={createOutsourcedTest.error} />
        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createOutsourcedTest.isPending}>
            {createOutsourcedTest.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
