'use client';

import { useState } from 'react';
import type { ReportSoFarProps } from '../report-so-far/report-so-far.interface';
import { StepFinish } from '../step-finish';
import { StepLabProfile } from '../step-lab-profile';
import { StepPathologist } from '../step-pathologist';
import { StepTestCatalog } from '../step-test-catalog';

const STEPS = [StepLabProfile, StepTestCatalog, StepPathologist, StepFinish];

/** First use: the lab, its tests, and who signs. Every step saves before the next one opens. */
export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(0);
  const [saved, setSaved] = useState<ReportSoFarProps>({});

  const goTo = (step: number) => {
    setCurrentStep(step);
    setFurthestStep(Math.max(step, furthestStep));
    window.scrollTo(0, 0);
  };

  // Steps already opened stay mounted, so going back does not lose what was typed.
  return STEPS.slice(0, furthestStep + 1).map((Step, index) => (
    <div key={index} hidden={index !== currentStep}>
      <Step
        step={index + 1}
        saved={saved}
        onNext={(added) => {
          setSaved({ ...saved, ...added });
          goTo(index + 1);
        }}
        onBack={() => goTo(index - 1)}
      />
    </div>
  ));
}
