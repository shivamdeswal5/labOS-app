import Link from 'next/link';
import { CheckCircle2, ClipboardList, FileEdit, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { RegisteredSample } from '../sample-success-modal/sample-success-modal.interface';

interface RegisteredSampleBannerProps {
  sample: RegisteredSample;
  onRegisterNext: () => void;
}

/** Stays on the page after the success window is closed, so the same sample is not registered again. */
export function RegisteredSampleBanner({ sample, onRegisterNext }: RegisteredSampleBannerProps) {
  return (
    <div className="p-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <p className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          Sample {sample.reportNumber} registered
        </p>
        <p className="text-xs text-muted-foreground">
          For <span className="font-semibold text-foreground">{sample.patient.name}</span>, {sample.panels.length}{' '}
          {sample.panels.length === 1 ? 'test' : 'tests'}.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="sm" className="h-9 text-xs font-semibold gap-1.5">
          <Link href={`/reports/${sample.reportId}/entry`}>
            <FileEdit className="w-4 h-4" />
            Enter Results Now
          </Link>
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onRegisterNext} className="h-9 text-xs font-semibold gap-1.5">
          <UserPlus className="w-4 h-4" />
          Register Next
        </Button>
        <Button asChild size="sm" variant="ghost" className="h-9 text-xs border border-border gap-1.5">
          <Link href="/accessions">
            <ClipboardList className="w-4 h-4 text-muted-foreground" />
            Worklist
          </Link>
        </Button>
      </div>
    </div>
  );
}
