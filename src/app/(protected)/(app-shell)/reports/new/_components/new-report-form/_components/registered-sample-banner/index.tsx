import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { RegisteredSample } from '../sample-success-modal/sample-success-modal.interface';

interface RegisteredSampleBannerProps {
  sample: RegisteredSample;
  onRegisterNext: () => void;
}

/** Stays on the page after the success window is closed, so the same sample is not registered again. */
export function RegisteredSampleBanner({ sample, onRegisterNext }: RegisteredSampleBannerProps) {
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-signed-wash p-5">
      <div>
        <p className="flex items-center gap-2 text-base font-semibold text-signed">
          <CheckCircle2 className="size-5 shrink-0" />
          Sample {sample.reportNumber} is registered
        </p>
        <p>
          {sample.patient.name}, {sample.panels.length} {sample.panels.length === 1 ? 'test' : 'tests'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={onRegisterNext}>
          Next patient
        </Button>
        <Button asChild variant="outline">
          <Link href={`/reports/${sample.reportId}/entry`}>Enter results</Link>
        </Button>
      </div>
    </div>
  );
}
