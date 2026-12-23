'use client';
'use no memo';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus2 } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/shared';
import { LoadErrors } from '@/components/shared/load-errors';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { useListPanels } from '@/features/panels/list-panels/use-list-panels';
import { useCreatePatient } from '@/features/patients/create-patient/use-create-patient';
import type { Patient } from '@/features/patients/patients.interface';
import { useCreateReport } from '@/features/reports/create-report/use-create-report';
import { PlanUpgradeModal } from '@/components/shared/plan-upgrade-modal';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import { isIntakeStopped } from '@/features/subscription/subscription.interface';
import { toCreatePatientRequest, toCreateReportRequest, toFormValues } from './new-report-form.formatter';
import { newReportSchema, type NewReportValues } from './new-report-form.schema';
import { OrderSummaryBar } from './_components/order-summary-bar';
import { PanelSelectorSection } from './_components/panel-selector-section';
import { PatientIntakeSection } from './_components/patient-intake-section';
import { RegisteredSampleBanner } from './_components/registered-sample-banner';
import { SampleSuccessModal } from './_components/sample-success-modal';
import type { RegisteredSample } from './_components/sample-success-modal/sample-success-modal.interface';

interface NewReportFormProps {
  initialPatient?: Patient | null;
  /** The home collection this sample came from. */
  collection?: CollectionRequest;
}

/** Registers a sample: saves the patient if they are new, then creates the report and its invoice together. */
export function NewReportForm({ initialPatient, collection }: NewReportFormProps) {
  const { data: panels = [], error: panelsError } = useListPanels();
  const { data: subscription } = useGetSubscription();
  const createPatient = useCreatePatient();
  const createReport = useCreateReport();

  const [registeredSample, setRegisteredSample] = useState<RegisteredSample | null>(null);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const { control, handleSubmit, reset, setValue } = useForm<NewReportValues>({
    resolver: zodResolver(newReportSchema),
    defaultValues: toFormValues(initialPatient, collection),
  });
  const [panelIds, enteredDiscount = 0] = useWatch({ control, name: ['panelIds', 'discount'] });

  const isLocked = isIntakeStopped(subscription?.status);
  const selectedPanels = panels.filter((panel) => panelIds.includes(panel.id));
  const totalPrice = selectedPanels.reduce((sum, panel) => sum + panel.price, 0);
  const discount = Math.min(enteredDiscount, totalPrice);
  const netTotal = totalPrice - discount;
  const isSubmitting = createPatient.isPending || createReport.isPending;
  const submitError = createPatient.error ?? createReport.error;

  const registerSample = async (values: NewReportValues) => {
    if (isLocked) {
      setIsUpgradeOpen(true);
      return;
    }
    if (isSubmitting || registeredSample) return;

    createReport.reset();
    let patient = values.existingPatient;
    if (!patient) {
      patient = await createPatient.mutateAsync(toCreatePatientRequest(values));
      // Keep the saved patient, so trying again after a failed report does not register them twice.
      setValue('existingPatient', patient);
    }

    const report = await createReport.mutateAsync(toCreateReportRequest(values, patient.id, { discount, netTotal }));
    setRegisteredSample({
      reportId: report.id,
      reportNumber: report.reportNumber,
      registeredAt: report.createdAt,
      patient,
      panels: selectedPanels,
      totalPrice,
      discount,
      invoice: report.invoice ?? null,
    });
    setIsSuccessOpen(true);
  };

  const submitForm = handleSubmit(async (values) => {
    // A failure is shown from the mutation's own error, next to the button.
    await registerSample(values).catch(() => undefined);
  });

  const startNextSample = () => {
    reset(toFormValues());
    createPatient.reset();
    createReport.reset();
    setIsSuccessOpen(false);
    setRegisteredSample(null);
  };

  return (
    <PageContainer variant="contained">
      <div className="space-y-6 pb-12">
        <PageHeader
          title="New Sample Registration"
          subtitle="Register the patient, choose the tests and print the barcode"
          icon={<FilePlus2 className="w-5 h-5" />}
          backHref="/accessions"
          breadcrumbs={[{ label: 'Sample Worklist', href: '/accessions' }, { label: 'New Registration' }]}
        />

        <LoadErrors errors={[panelsError]} />
        {registeredSample && <RegisteredSampleBanner sample={registeredSample} onRegisterNext={startNextSample} />}

        <form onSubmit={submitForm} noValidate className="space-y-6">
          <PatientIntakeSection control={control} setValue={setValue} />
          <PanelSelectorSection control={control} />
          {submitError && (
            <p role="alert" className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
              The sample was not registered: {submitError.message}
            </p>
          )}
          <OrderSummaryBar
            control={control}
            selectedCount={selectedPanels.length}
            totalPrice={totalPrice}
            netTotal={netTotal}
            isSubmitting={isSubmitting}
            isRegistered={registeredSample !== null}
            onRegisterNext={startNextSample}
          />
        </form>

        {registeredSample && (
          <SampleSuccessModal
            isOpen={isSuccessOpen}
            onClose={() => setIsSuccessOpen(false)}
            sample={registeredSample}
            onRegisterNext={startNextSample}
          />
        )}
        <PlanUpgradeModal isOpen={isUpgradeOpen} onClose={() => setIsUpgradeOpen(false)} />
      </div>
    </PageContainer>
  );
}
