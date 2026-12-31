import { useEffect, useRef, useState } from 'react';
import type { FieldErrors, UseFormReturn } from 'react-hook-form';
import { useURLState } from '@/hooks/use-url-state';
import { PHONE } from '@/lib/phone-width';
import type { NewReportValues } from './new-report-form.schema';

/** What each step asks. The fields are checked before the next step opens. */
export const STEPS: { title: string; fields: (keyof NewReportValues)[] }[] = [
  { title: 'Patient', fields: ['name', 'phone', 'age', 'sex', 'dateOfBirth', 'remarks'] },
  { title: 'Tests', fields: ['panelIds'] },
  { title: 'Payment', fields: ['discount', 'advance'] },
];

/** A second tap on the same spot must not press the button of the next step: the last one registers. */
const DOUBLE_TAP_MS = 500;

/**
 * On a phone the form comes in three steps; on a wider screen everything is on one page and this changes nothing.
 * The step is in the URL, so the phone's own Back button goes one step back and what was typed stays.
 */
export function usePhoneSteps({ handleSubmit, clearErrors }: Pick<UseFormReturn<NewReportValues>, 'handleSubmit' | 'clearErrors'>) {
  const { getNumberParam, setParams } = useURLState();
  // After a reload the form is empty, so an old address must not open a later step.
  const [furthest, setFurthest] = useState(1);
  const movedAt = useRef(0);
  const step = Math.min(Math.max(getNumberParam('step', 1), 1), furthest);

  useEffect(() => {
    if (window.matchMedia(PHONE).matches) window.scrollTo({ top: 0 });
  }, [step]);

  const openStep = (next: number) => {
    movedAt.current = Date.now();
    setFurthest(Math.max(furthest, next));
    setParams({ step: next }, { isNewStep: true });
  };

  /** Only this step has to be right; what the later ones still miss is not an error yet. */
  const checkThenOpenNext = () =>
    handleSubmit(
      () => openStep(step + 1),
      (errors) => {
        if (STEPS[step - 1].fields.some((field) => errors[field])) return;
        clearErrors(STEPS.slice(step).flatMap(({ fields }) => fields));
        openStep(step + 1);
      },
    )();

  return {
    step,
    /** True when this press only moved on to the next step, or came too soon after the last one. */
    takesPress: () => {
      if (!window.matchMedia(PHONE).matches) return false;
      if (Date.now() - movedAt.current < DOUBLE_TAP_MS) return true;
      if (step === STEPS.length) return false;
      void checkThenOpenNext();
      return true;
    },
    openStepWithError: (errors: FieldErrors<NewReportValues>) => {
      const first = STEPS.findIndex(({ fields }) => fields.some((field) => errors[field])) + 1;
      if (first > 0 && first !== step && window.matchMedia(PHONE).matches) openStep(first);
    },
    restart: () => {
      setFurthest(1);
      setParams({ step: null });
    },
  };
}
