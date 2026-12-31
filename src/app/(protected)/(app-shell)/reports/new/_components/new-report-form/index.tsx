'use client';
'use no memo';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, UserPlus } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/shared';
import { LoadErrors } from '@/components/shared/load-errors';
import { Button } from '@/components/ui/button';
import { useListOfferedPanels } from '@/features/panels/list-panels/use-list-offered-panels';
import { useCreatePatient } from '@/features/patients/create-patient/use-create-patient';
import type { Patient } from '@/features/patients/patients.interface';
import { useCreateReport } from '@/features/reports/create-report/use-create-report';
import { PlanUpgradeModal } from '@/components/shared/plan-upgrade-modal';
import { describeFailure } from '@/config/api-error';
import { useGetSubscription } from '@/features/subscription/get-subscription/use-get-subscription';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { isIntakeStopped } from '@/features/subscription/subscription.interface';
import { amountPaidNow, toCreatePatientRequest, toCreateReportRequest, toFormValues, type VisitedSample } from './new-report-form.formatter';
import { newReportSchema, type NewReportValues } from './new-report-form.schema';
import { OrderPanel } from './_components/order-panel';
import { PanelSelectorSection } from './_components/panel-selector-section';
import { PaymentChoice } from './_components/payment-choice';
import { PatientIntakeSection } from './_components/patient-intake-section';
import { RegisteredSampleBanner } from './_components/registered-sample-banner';
import { SampleSuccessModal } from './_components/sample-success-modal';
import { StepHeader } from './_components/step-header';
import { STEPS, usePhoneSteps } from './use-phone-steps';
import type { RegisteredSample } from './_components/sample-success-modal/sample-success-modal.interface';

interface NewReportFormProps {
  initialPatient?: Patient | null;
  /** The home visit this sample came from. */
  visited?: VisitedSample;
  /** The doctor whose page the form was opened from. */
  doctorId?: string;
}

/** Registers a sample: saves the patient if they are new, then creates the report and its invoice together. */
export function NewReportForm({ initialPatient, visited, doctorId }: NewReportFormProps) {
  const { data: panels = [], error: panelsError } = useListOfferedPanels();
  const { data: subscription } = useGetSubscription();
  const router = useRouter();
  const createPatient = useCreatePatient();
  const createReport = useCreateReport();

  const [registeredSample, setRegisteredSample] = useState<RegisteredSample | null>(null);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const { control, handleSubmit, reset, setValue, clearErrors } = useForm<NewReportValues>({
    resolver: zodResolver(newReportSchema),
    defaultValues: toFormValues(initialPatient, visited, doctorId),
  });
  const [panelIds, enteredDiscount = 0, paymentMode, advance, existingPatient, typedName] = useWatch({
    control,
    name: ['panelIds', 'discount', 'paymentMode', 'advance', 'existingPatient', 'name'],
  });
  const { step, takesPress, openStepWithError, restart } = usePhoneSteps({ handleSubmit, clearErrors });

  const isLocked = isIntakeStopped(subscription?.status);
  const selectedPanels = panels.filter((panel) => panelIds.includes(panel.id));
  const totalPrice = selectedPanels.reduce((sum, panel) => sum + panel.price, 0);
  const discount = Math.min(enteredDiscount, totalPrice);
  const netTotal = totalPrice - discount;
  const paidNow = amountPaidNow({ paymentMode, advance }, netTotal);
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

    const report = await createReport.mutateAsync(toCreateReportRequest(values, patient.id, { discount, netTotal }, visited?.visit.id));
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

  const submitForm = (event: FormEvent) => {
    event.preventDefault();
    if (registeredSample || takesPress()) return;
    // A failure is shown from the mutation's own error, next to the button.
    void handleSubmit((values) => registerSample(values).catch(() => undefined), openStepWithError)(event);
  };

  const startNextSample = () => {
    // The next patient is not from this visit.
    if (visited) return router.push('/reports/new');
    reset(toFormValues());
    createPatient.reset();
    createReport.reset();
    setIsSuccessOpen(false);
    setRegisteredSample(null);
    restart();
  };

  const startNextButton = (
    <Button type="button" onClick={startNextSample} className="h-13 sm:h-13">
      <UserPlus className="size-4.5" />
      Next patient
    </Button>
  );
  const registerButton = (
    <Button type="submit" disabled={isSubmitting} className="h-13 sm:h-13">
      {isSubmitting && <Loader2 className="size-4.5 animate-spin" />}
      {isSubmitting ? 'Registering…' : paidNow > 0 ? `Register, ${formatCurrency(paidNow)} paid` : 'Register'}
    </Button>
  );
  const back = visited ? { label: 'Home visit', href: `/collections?booking=${visited.visit.id}` } : { label: 'Today', href: '/' };

  return (
    <PageContainer variant="full-bleed">
      <div className="space-y-5">
        <StepHeader step={step} patientName={existingPatient?.name ?? typedName} leaveTo={back} />
        <div className="max-sm:hidden">
          <PageHeader
            title="New sample"
            subtitle={visited ? `Samples taken at home, ${formatDateTime(visited.visit.collectedAt)}` : 'Who it is, which tests, and when they pay'}
            back={back}
          />
        </div>
        <LoadErrors errors={[panelsError]} />
        {registeredSample && <RegisteredSampleBanner sample={registeredSample} onRegisterNext={startNextSample} />}

        <form onSubmit={submitForm} noValidate className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <fieldset disabled={registeredSample !== null} className={cn('min-w-0 space-y-5', step === 3 && 'max-sm:hidden')}>
            <div className={cn(step !== 1 && 'max-sm:hidden')}>
              <PatientIntakeSection control={control} setValue={setValue} />
            </div>
            <div className={cn(step !== 2 && 'max-sm:hidden')}>
              <PanelSelectorSection control={control} />
            </div>
          </fieldset>

          <aside
            aria-label="Bill and payment"
            className={cn(
              step !== 3 && 'max-sm:hidden',
              'flex flex-col rounded-2xl bg-card shadow-sheet lg:sticky lg:top-22 lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto',
            )}
          >
            {/* Only the tests scroll: the total and how it is paid are always in sight. On a phone they come first. */}
            <fieldset disabled={registeredSample !== null} className="contents">
              <div className="p-5 lg:min-h-32 lg:overflow-y-auto">
                <OrderPanel
                  panels={selectedPanels}
                  onRemove={(panelId) => setValue('panelIds', panelIds.filter((id) => id !== panelId))}
                />
              </div>
              {selectedPanels.length > 0 && (
                <div className="shrink-0 border-border p-5 max-sm:order-first max-sm:border-b sm:border-t lg:pb-0">
                  <PaymentChoice control={control} totalPrice={totalPrice} netTotal={netTotal} paidNow={paidNow} />
                </div>
              )}
            </fieldset>
            <div className="hidden shrink-0 flex-col gap-3 p-5 lg:flex">
              {submitError && <SubmitError error={submitError} />}
              {registeredSample ? startNextButton : registerButton}
            </div>
          </aside>

          {/* Phone and tablet: the total and the button stay in reach of the thumb. */}
          <div className="sticky bottom-0 z-30 -mx-4 space-y-2 bg-card px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-border)] sm:-mx-6 sm:px-6 lg:hidden">
            {submitError && <SubmitError error={submitError} />}
            <div className="flex items-center justify-between gap-4">
              <p className={cn('leading-tight', step === 1 && 'max-sm:hidden')}>
                <span className="block text-xl font-semibold">{formatCurrency(netTotal)}</span>
                <span className="text-sm text-muted-foreground">{selectedPanels.length === 1 ? '1 test' : `${selectedPanels.length} tests`}</span>
              </p>
              {!registeredSample && step < STEPS.length && (
                <Button type="submit" className="h-13 flex-1 sm:hidden">
                  Next
                </Button>
              )}
              <div className={cn('contents', !registeredSample && step < STEPS.length && 'max-sm:hidden')}>{registeredSample ? startNextButton : registerButton}</div>
            </div>
          </div>
        </form>

        {registeredSample && (
          <SampleSuccessModal
            isOpen={isSuccessOpen}
            onClose={() => setIsSuccessOpen(false)}
            sample={registeredSample}
            onRegisterNext={startNextSample}
          />
        )}
        {isUpgradeOpen && <PlanUpgradeModal onClose={() => setIsUpgradeOpen(false)} />}
      </div>
    </PageContainer>
  );
}

function SubmitError({ error }: { error: Error }) {
  return (
    <p role="alert" className="font-semibold text-destructive">
      {describeFailure('The sample was not registered', error)}
    </p>
  );
}
