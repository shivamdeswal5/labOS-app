'use client';

import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useGenerateClinicalRemarks } from '@/features/reports/generate-clinical-remarks/use-generate-clinical-remarks';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { evaluateNormalRange } from '@/lib/range-checker';
import { rulesFor } from '@/lib/report-status';

interface RemarksFieldProps {
  report: DetailedReport;
  values: Record<string, string>;
  remarks: string;
  onRemarksChange: (remarks: string) => void;
}

/** The signer's remarks, with an optional AI draft they must review before signing. */
export function RemarksField({ report, values, remarks, onRemarksChange }: RemarksFieldProps) {
  const generateRemarks = useGenerateClinicalRemarks(report.id);
  const { canEditResults } = rulesFor(report);

  const draftValues = report.reportPanels
    .flatMap(({ panel }) => panel?.sections ?? [])
    .flatMap((section) => section.parameters ?? [])
    .map((parameter) => ({ parameter, value: (values[parameter.id] ?? '').trim() }))
    .filter(({ value }) => value.length > 0)
    .map(({ parameter, value }) => ({
      parameterId: parameter.id,
      value,
      isOutOfRange: evaluateNormalRange(parameter.normalRange, value, report.patient?.sex).isOutOfRange,
    }));

  const suggestRemarks = () =>
    generateRemarks.mutate({ draftValues }, { onSuccess: ({ impression }) => impression && onRemarksChange(impression) });

  return (
    <div className="p-3 bg-muted/40 rounded-lg border border-border space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="clinicalRemarks" className="text-xs font-semibold text-foreground">
          Remarks
        </label>
        {canEditResults && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={suggestRemarks}
            disabled={generateRemarks.isPending || draftValues.length === 0}
            title={draftValues.length === 0 ? 'Enter results first' : 'Replaces the text below with an AI draft for you to check'}
            className="h-7 gap-1.5 text-xs"
          >
            {generateRemarks.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {generateRemarks.isPending ? 'Writing…' : 'Draft with AI'}
          </Button>
        )}
      </div>
      <Textarea
        id="clinicalRemarks"
        value={remarks}
        disabled={!canEditResults}
        onChange={(event) => onRemarksChange(event.target.value)}
        rows={3}
        placeholder="Interpretation or notes to print on the report"
        className="text-xs"
      />
      {generateRemarks.error && (
        <p role="alert" className="text-xs text-destructive">
          No draft was written: {generateRemarks.error.message}
        </p>
      )}
    </div>
  );
}
