'use client';

import { useState } from 'react';
import { OnboardingLayout } from '../onboarding-layout';
import { StepFinish } from '../step-finish';
import { StepLabProfile } from '../step-lab-profile';
import { StepPathologist } from '../step-pathologist';
import { StepTestCatalog } from '../step-test-catalog';

const STEPS = [
  { title: 'Lab', component: StepLabProfile },
  { title: 'Signature', component: StepPathologist },
  { title: 'Tests', component: StepTestCatalog },
  { title: 'Done', component: StepFinish },
];

/** First use: the lab, who signs its reports, and its tests. Every step saves before the next one opens. */
export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(0);

  const goTo = (step: number) => {
    setCurrentStep(step);
    setFurthestStep(Math.max(step, furthestStep));
  };

  return (
    <OnboardingLayout steps={STEPS.map(({ title }) => title)} currentStep={currentStep}>
      {/* Steps already opened stay mounted, so going back does not lose what was typed. */}
      {STEPS.slice(0, furthestStep + 1).map(({ title, component: Step }, index) => (
        <div key={title} hidden={index !== currentStep}>
          <Step onNext={() => goTo(index + 1)} onBack={() => goTo(index - 1)} />
        </div>
      ))}
    </OnboardingLayout>
  );
}
