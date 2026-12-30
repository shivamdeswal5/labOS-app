'use client';

import { FormError } from '@/components/form/form-error';
import { SideSection } from '@/components/layout/side-section';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useGenerateClinicalRemarks } from '@/features/reports/generate-clinical-remarks/use-generate-clinical-remarks';
import type { DetailedReport } from '@/features/reports/reports.interface';
import type { ReadResult } from '@/lib/read-results';

interface RemarksFieldProps {
  report: DetailedReport;
  results: ReadResult[];
  remarks: string;
  onRemarksChange: (remarks: string) => void;
}

/** The signer's remarks, with an optional AI draft they must review before signing. */
export function RemarksField({ report, results, remarks, onRemarksChange }: RemarksFieldProps) {
  const generateRemarks = useGenerateClinicalRemarks(report.id);
  const draftValues = results
    .filter(({ status }) => status !== 'EMPTY')
    .map(({ id, value, isOutOfRange }) => ({ parameterId: id, value: value.trim(), isOutOfRange }));

  const suggestRemarks = () =>
    generateRemarks.mutate({ draftValues }, { onSuccess: ({ impression }) => impression && onRemarksChange(impression) });

  return (
    <SideSection className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="clinicalRemarks" className="text-lg font-semibold">
          Remarks
        </label>
        <Button
          type="button"
          variant="link"
          onClick={suggestRemarks}
          disabled={generateRemarks.isPending || draftValues.length === 0}
          title={draftValues.length === 0 ? 'Enter results first' : 'Replaces the text below with an AI draft for you to check'}
          className="px-0"
        >
          {generateRemarks.isPending ? 'Writing…' : 'Draft with AI'}
        </Button>
      </div>
      <Textarea
        id="clinicalRemarks"
        value={remarks}
        onChange={(event) => onRemarksChange(event.target.value)}
        rows={4}
        placeholder="Printed on the report"
      />
      <FormError title="No draft was written" error={generateRemarks.error} />
    </SideSection>
  );
}
