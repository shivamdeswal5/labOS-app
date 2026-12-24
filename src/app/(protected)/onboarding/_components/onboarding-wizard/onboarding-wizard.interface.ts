import type { ReportSoFarProps } from '../report-so-far/report-so-far.interface';

export interface OnboardingStepProps {
  /** Counted from 1. */
  step: number;
  /** What earlier steps saved, for the picture of the report. */
  saved: ReportSoFarProps;
  onNext: (added?: ReportSoFarProps) => void;
  onBack: () => void;
}
