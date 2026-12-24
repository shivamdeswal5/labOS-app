import Link from 'next/link';
import { FileCheck2, Lock } from 'lucide-react';
import { ReportStatusBadge } from '@/components/shared/report-status-badge';
import { Button } from '@/components/ui/button';
import type { DetailedReport } from '@/features/reports/reports.interface';
import { rulesFor } from '@/lib/report-status';
import type { SaveState } from '../../../../use-save-results';

interface EntryActionsProps {
  report: DetailedReport;
  enteredCount: number;
  testCount: number;
  /** Something is typed and the report is not being signed. */
  canSubmit: boolean;
  canSign: boolean;
  onSave: () => void;
  saveState: SaveState;
  onFinalize: () => void;
  isFinalizing: boolean;
}

/** Whether the draft is saved, and signing, while the report is open; a way to print it once it is signed. */
export function EntryActions({
  report,
  enteredCount,
  testCount,
  canSubmit,
  canSign,
  onSave,
  saveState,
  onFinalize,
  isFinalizing,
}: EntryActionsProps) {
  const { canEditResults } = rulesFor(report);

  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-b-2xl border-t border-border bg-card px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
      {canEditResults ? (
        <div role="status" className="flex items-center gap-3">
          {saveState.error ? (
            <>
              <span className="text-destructive">Not saved: {saveState.error}</span>
              <Button type="button" variant="outline" size="sm" onClick={onSave}>
                Save again
              </Button>
            </>
          ) : (
            <span className="text-muted-foreground">{saveState.isSaving ? 'Saving…' : 'Saves as you go'}</span>
          )}
        </div>
      ) : (
        <ReportStatusBadge status={report.status} />
      )}

      <p className="text-muted-foreground">
        <span className="font-semibold text-foreground">
          {enteredCount} / {testCount}
        </span>{' '}
        results
      </p>

      {!canEditResults && (
        <Button asChild variant="outline">
          <Link href={`/reports/${report.id}/preview`}>View and print</Link>
        </Button>
      )}
      {canEditResults && canSign && (
        <Button type="button" onClick={onFinalize} disabled={!canSubmit} title="Ctrl+Enter" className="w-full sm:w-auto">
          <FileCheck2 className="size-4.5" />
          {isFinalizing ? 'Signing…' : 'Check and sign'}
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
