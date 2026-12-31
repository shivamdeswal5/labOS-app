'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckboxField } from '@/components/form/checkbox-field';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { describeFailure } from '@/config/api-error';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useLatestReportNotification } from '@/features/notifications/list-notifications/use-list-notifications';
import { useRecordWhatsAppOpened } from '@/features/notifications/record-whatsapp-opened/use-record-whatsapp-opened';
import { useUpdatePatient } from '@/features/patients/update-patient/use-update-patient';
import { useRBAC } from '@/hooks/use-rbac';
import { formatDateTime } from '@/lib/formatters';
import { buildPatientReportUrl } from '@/lib/patient-report-url';
import { toIndianMobile } from '@/lib/phone';
import { whatsAppLink } from '@/lib/whatsapp-link';
import { MessageBubble } from './_components/message-bubble';
import { toReportMessage } from './send-whatsapp-modal.formatter';
import type { SendableReport } from './send-whatsapp-modal.interface';
import { sendWhatsAppSchema, type SendWhatsAppValues } from './send-whatsapp-modal.schema';

interface SendWhatsAppModalProps {
  report: SendableReport;
  onClose: () => void;
}

/** Opens WhatsApp with the report message ready; staff press send there. Pathiq cannot see whether they did. */
export function SendWhatsAppModal({ report, onClose }: SendWhatsAppModalProps) {
  'use no memo';
  const { data: lab } = useGetLab();
  const { data: latestMessage } = useLatestReportNotification(report.id);
  const { can } = useRBAC();
  const recordOpened = useRecordWhatsAppOpened();
  const updatePatient = useUpdatePatient();
  const [copied, setCopied] = useState<'message' | 'link' | 'failed' | null>(null);

  const { patient } = report;
  const savedPhone = toIndianMobile(patient?.phone);
  const { control, handleSubmit } = useForm<SendWhatsAppValues>({
    resolver: zodResolver(sendWhatsAppSchema),
    // A changed number may belong to a relative, so it replaces a saved one only when staff ask for it.
    defaultValues: { phone: patient?.phone ?? '', isPhoneSaved: savedPhone === null },
  });
  const typedPhone = toIndianMobile(useWatch({ control, name: 'phone' }));
  const canSavePhone = Boolean(patient?.id) && can('REPORTS:CREATE') && typedPhone !== null && typedPhone !== savedPhone;
  const message = toReportMessage(report, lab?.name ?? '');

  const openWhatsApp = handleSubmit(async ({ phone, isPhoneSaved }) => {
    const destination = toIndianMobile(phone);
    if (!destination) return;
    window.open(whatsAppLink(destination, message), '_blank', 'noopener');

    const results = await Promise.allSettled([
      recordOpened.mutateAsync({ reportId: report.id, destination, message }),
      patient?.id && canSavePhone && isPhoneSaved ? updatePatient.mutateAsync({ id: patient.id, data: { phone: destination } }) : null,
    ]);
    if (results.every(({ status }) => status === 'fulfilled')) onClose();
  });

  const copy = async (what: 'message' | 'link', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {
      setCopied('failed');
    }
  };

  return (
    <Modal isOpen onClose={onClose} size="lg" title="Send the report on WhatsApp" description="WhatsApp opens with this message ready. You press send there.">
      <form onSubmit={openWhatsApp} noValidate className="space-y-4">
        <TextField
          control={control}
          name="phone"
          type="tel"
          label="Mobile number"
          required
          placeholder="98123 45678"
          hint={savedPhone ? undefined : 'No mobile number is saved for this patient.'}
        />
        {canSavePhone && (
          <CheckboxField
            control={control}
            name="isPhoneSaved"
            label={savedPhone ? `Replace ${patient?.name ?? 'the patient'}'s saved number with this one` : 'Save this number for the patient'}
          />
        )}

        {latestMessage?.status === 'FAILED' && (
          <p className="text-sm text-destructive">
            The last message failed: {latestMessage.failureReason ?? 'check the phone number.'}
          </p>
        )}
        {(latestMessage?.status === 'DELIVERED' || latestMessage?.status === 'READ') && (
          <p className="text-sm text-muted-foreground">
            Already delivered to {latestMessage.destination} on {formatDateTime(latestMessage.deliveredAt)}.
          </p>
        )}

        <MessageBubble text={message} />

        {recordOpened.isError && (
          <p role="alert" className="text-sm text-destructive">
            {describeFailure('WhatsApp was opened, but this was not recorded', recordOpened.error)}
          </p>
        )}
        {updatePatient.isError && (
          <p role="alert" className="text-sm text-destructive">
            {describeFailure('The number was not saved to the patient', updatePatient.error)}
          </p>
        )}
        {copied === 'failed' && (
          <p role="alert" className="text-sm text-destructive">
            Your browser did not allow copying. Select the text and copy it by hand.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => copy('message', message)}>
              {copied === 'message' ? 'Copied' : 'Copy message'}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => copy('link', buildPatientReportUrl(report.shareToken))}>
              {copied === 'link' ? 'Copied' : 'Copy link'}
            </Button>
          </div>
          {/* Without the lab's name the message would be wrong. */}
          <Button type="submit" size="sm" disabled={!lab || recordOpened.isPending || updatePatient.isPending} className="gap-1.5">
            <WhatsAppIcon className="w-4 h-4" />
            Open WhatsApp
          </Button>
        </div>
      </form>
    </Modal>
  );
}
