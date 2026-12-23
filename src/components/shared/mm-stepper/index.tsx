'use client';

import { Button } from '@/components/ui/button';

interface MmStepperProps {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

const STEPS = [-5, -1, 1, 5];

/** Sets a distance on paper in millimetres. */
export function MmStepper({ label, hint, value, min, max, onChange }: MmStepperProps) {
  const stepButton = (step: number) => (
    <Button
      key={step}
      type="button"
      variant="outline"
      size="sm"
      onClick={() => onChange(Math.min(max, Math.max(min, value + step)))}
      disabled={step < 0 ? value <= min : value >= max}
      aria-label={`${label}: ${Math.abs(step)} mm ${step < 0 ? 'less' : 'more'}`}
      className="h-7 px-2 font-mono text-xs"
    >
      {step > 0 ? `+${step}` : step}
    </Button>
  );

  return (
    <div role="group" aria-label={label} className="space-y-1.5">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <div className="flex items-center gap-1">
        {STEPS.filter((step) => step < 0).map(stepButton)}
        <output className="min-w-16 text-center text-sm font-mono font-bold text-foreground">{value} mm</output>
        {STEPS.filter((step) => step > 0).map(stepButton)}
      </div>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}
