'use client';

import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { SelectField } from '@/components/form/select-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import { SearchInput } from '@/components/ui/search-input';
import { useCreateOutsourcedTest } from '@/features/referrals/create-outsourced-test/use-create-outsourced-test';
import { useListReports } from '@/features/reports/list-reports/use-list-reports';
import { useSettledValue } from '@/hooks/use-settled-value';
import { REFERENCE_LAB_SUGGESTIONS, TEST_SUGGESTIONS } from './new-send-out-drawer.constants';
import { newSendOutSchema, type NewSendOutValues } from './new-send-out-drawer.schema';

/** More than this is not a list to choose from: then the search box appears. */
const OFFERED_REPORTS = { page: 1, limit: 50 };

export function NewSendOutDrawer({ onClose, onSaved }: { onClose: () => void; onSaved: (sendOut: { id: string }) => void }) {
  const [search, setSearch] = useState('');
  // A signed report is final, so nothing more can be added to it.
  const { data: reports, error: reportsError } = useListReports({ search: useSettledValue(search.trim()) || undefined, status: 'DRAFT' }, OFFERED_REPORTS);
  const createOutsourcedTest = useCreateOutsourcedTest();
  const listId = useId();
  const { control, handleSubmit, resetField } = useForm<NewSendOutValues>({
    resolver: zodResolver(newSendOutSchema),
    // No report is chosen in advance, so a test is never recorded for the wrong patient.
    defaultValues: { reportId: '', testName: '', referenceLabName: '', cost: undefined, notes: '' },
  });

  const reportOptions = (reports?.data ?? []).map((report) => ({ value: report.id, label: `${report.patient.name}, ${report.reportNumber}` }));
  const hasMoreReports = search !== '' || (reports?.total ?? 0) > OFFERED_REPORTS.limit;

  const saveSendOut = handleSubmit((values) =>
    createOutsourcedTest.mutate(
      {
        reportId: values.reportId,
        testName: values.testName,
        referenceLabName: values.referenceLabName,
        cost: values.cost,
        notes: values.notes || undefined,
      },
      { onSuccess: onSaved },
    ),
  );

  return (
    <Drawer isOpen onClose={onClose} title="Send a test to another lab" isFullOnPhone>
      <form onSubmit={saveSendOut} noValidate className="space-y-5 pt-1">
        <LoadErrors errors={[reportsError]} />
        {hasMoreReports && (
          <SearchInput
            value={search}
            onChange={(text) => {
              setSearch(text);
              // The chosen patient may no longer be in the list, and must not be saved unseen.
              resetField('reportId');
            }}
            label="Search patients"
            placeholder="Search by name, phone or report number"
          />
        )}
        <SelectField
          control={control}
          name="reportId"
          label="Patient"
          options={reportOptions}
          placeholder={!reports ? 'Loading…' : 'Choose a patient…'}
          hint="Patients whose report is not signed yet"
         
        />
        <TextField control={control} name="testName" label="Test" list={`${listId}-tests`} autoComplete="off" />
        <TextField control={control} name="referenceLabName" label="Sent to" list={`${listId}-labs`} autoComplete="off" />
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
        <NumberField control={control} name="cost" label="Cost to you (₹)" min={0} />
        <TextareaField control={control} name="notes" label="Notes" rows={2} hint="For your staff only. Not printed on the report." />
        <DrawerFoot>
          <FormError title="The test was not saved" error={createOutsourcedTest.error} />
          <Button type="submit" disabled={createOutsourcedTest.isPending} className="w-full">
            {createOutsourcedTest.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
