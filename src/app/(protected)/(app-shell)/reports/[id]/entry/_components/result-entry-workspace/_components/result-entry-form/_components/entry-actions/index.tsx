import Link from 'next/link';
import { FileCheck2, Lock, Save } from 'lucide-react';
import { ReportStatusBadge } from '@/components/shared/report-status-badge';
import { Button } from '@/components/ui/button';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { rulesFor } from '@/lib/report-status';

interface EntryActionsProps {
  report: DetailedReport;
  enteredCount: number;
  testCount: number;
  /** Something is typed and nothing is being saved. */
  canSubmit: boolean;
  canSign: boolean;
  onSaveDraft: () => void;
  onFinalize: () => void;
  isSaving: boolean;
  isFinalizing: boolean;
}

/** Save and sign while the report is open; a way to print it once it is signed. */
export function EntryActions({
  report,
  enteredCount,
  testCount,
  canSubmit,
  canSign,
  onSaveDraft,
  onFinalize,
  isSaving,
  isFinalizing,
}: EntryActionsProps) {
  const { canEditResults } = rulesFor(report);

  return (
    <div className="p-3.5 bg-card border-t border-border flex flex-wrap items-center justify-between gap-3 mt-auto text-xs">
      {canEditResults ? (
        <Button type="button" variant="outline" size="sm" onClick={onSaveDraft} disabled={!canSubmit} className="h-9 gap-1.5 text-xs">
          <Save className="w-3.5 h-3.5" />
          {isSaving ? 'Saving…' : 'Save draft (Ctrl+S)'}
        </Button>
      ) : (
        <ReportStatusBadge status={report.status} />
      )}

      <p className="text-muted-foreground">
        <span className="font-mono font-semibold text-foreground">
          {enteredCount} / {testCount}
        </span>{' '}
        results{enteredCount === 0 && canEditResults && ': enter at least one to save'}
      </p>

      {!canEditResults && (
        <Button asChild variant="outline" size="sm" className="h-9 text-xs">
          <Link href={`/reports/${report.id}/preview`}>View and print</Link>
        </Button>
      )}
      {canEditResults && canSign && (
        <Button type="button" size="sm" onClick={onFinalize} disabled={!canSubmit} className="h-9 gap-1.5 text-xs font-semibold px-4">
          <FileCheck2 className="w-3.5 h-3.5" />
          {isFinalizing ? 'Signing…' : 'Sign report (Ctrl+Enter)'}
        </Button>
      )}
      {canEditResults && !canSign && (
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <Lock className="w-3.5 h-3.5" />
          Only a pathologist or a registered owner can sign.
        </p>
      )}
    </div>
  );
}
