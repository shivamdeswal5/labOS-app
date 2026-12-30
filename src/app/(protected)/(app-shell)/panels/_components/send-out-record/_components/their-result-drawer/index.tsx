'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { CheckboxField } from '@/components/form/checkbox-field';
import { FormError } from '@/components/form/form-error';
import { NumberField } from '@/components/form/number-field';
import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerFoot } from '@/components/ui/drawer';
import type { OutsourcedTest } from '@/features/referrals/referrals.interface';
import { useUpdateOutsourcedStatus } from '@/features/referrals/update-outsourced-status/use-update-outsourced-status';

const theirResultSchema = z.object({
  resultSummary: z.string().trim().min(2, 'Type the result').max(5000, 'The result is too long'),
  referenceLabReportId: z.string().trim().max(100, 'Use at most 100 characters'),
  cost: z.number().min(0, 'The cost cannot be negative').optional(),
  isNameChecked: z.boolean().refine(Boolean, 'Check the name on their report'),
});
type TheirResultValues = z.infer<typeof theirResultSchema>;

/** Typed from the other lab's report. The name is checked first: papers of two patients are easily mixed up. */
export function TheirResultDrawer({ sendOut, onClose }: { sendOut: OutsourcedTest; onClose: () => void }) {
  const updateStatus = useUpdateOutsourcedStatus();
  const { control, handleSubmit } = useForm<TheirResultValues>({
    resolver: zodResolver(theirResultSchema),
    defaultValues: {
      resultSummary: sendOut.resultSummary ?? '',
      referenceLabReportId: sendOut.referenceLabReportId ?? '',
      cost: sendOut.cost ?? undefined,
      isNameChecked: false,
    },
  });
  const save = handleSubmit((values) => updateStatus.mutate({ id: sendOut.id, dto: { status: 'RECEIVED', ...values } }, { onSuccess: onClose }));

  return (
    <Drawer isOpen onClose={onClose} title="Type their result" description={`${sendOut.testName} by ${sendOut.referenceLabName}`} isFullOnPhone>
      <form onSubmit={save} noValidate className="space-y-5 pt-1">
        <CheckboxField
          control={control}
          name="isNameChecked"
          label={`Their report says ${sendOut.patientName}`}
          description={[sendOut.patientAge, sendOut.patientSex?.toLowerCase()].filter(Boolean).join(', ')}
          className="rounded-lg border border-border px-3.5 py-3 has-checked:border-primary has-checked:bg-chosen"
        />
        <TextareaField
          control={control}
          name="resultSummary"
          label="Result"
          rows={5}
          placeholder="For example 24 ng/mL. Their normal range: 30 to 100"
          hint="Printed on the patient's report, with the name of the other lab."
        />
        <TextField control={control} name="referenceLabReportId" label="Number on their report" autoComplete="off" />
        <NumberField control={control} name="cost" label="Cost to you (₹)" min={0} step="any" />
        <DrawerFoot>
          <FormError title="The result was not saved" error={updateStatus.error} />
          <Button type="submit" disabled={updateStatus.isPending} className="w-full">
            {updateStatus.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DrawerFoot>
      </form>
    </Drawer>
  );
}
