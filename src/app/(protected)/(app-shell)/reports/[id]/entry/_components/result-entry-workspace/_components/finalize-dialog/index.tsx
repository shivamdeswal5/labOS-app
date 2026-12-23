import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import type { DetailedReport } from '@/features/reports/reports.interface';

interface FinalizeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  report: DetailedReport;
  /** Tests that would be signed without a result. */
  missingTests: string[];
  onConfirm: () => void;
}

export function FinalizeDialog({ isOpen, onClose, report, missingTests, onConfirm }: FinalizeDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" showCloseButton={false}>
      <div className="flex flex-col items-center gap-4 text-center py-2">
        <div className="w-14 h-14 rounded-full bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7 text-amber-600 dark:text-amber-400" />
        </div>
        <div>
          <h3 className="text-base font-bold text-foreground mb-1">Sign this report?</h3>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
            After signing, the results <strong>cannot be changed</strong> without a recorded amendment. Check every value first.
          </p>
        </div>
        <div className="w-full px-3 py-3 bg-muted/60 rounded-lg border border-border text-left">
          <p className="text-sm font-semibold text-foreground">{report.patient?.name ?? 'Patient name missing'}</p>
          <p className="text-xs text-muted-foreground font-mono">{report.reportNumber}</p>
        </div>
        {missingTests.length > 0 && (
          <div role="alert" className="w-full px-3 py-2.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-left text-xs dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800">
            <p className="font-semibold">
              {missingTests.length === 1 ? '1 test has no result' : `${missingTests.length} tests have no result`}. The report will show “-” for:
            </p>
            <p className="mt-1 max-h-24 overflow-y-auto">{missingTests.join(', ')}</p>
          </div>
        )}
        <div className="flex items-center gap-2 w-full pt-1">
          <Button type="button" variant="outline" size="sm" className="flex-1 h-9 text-xs" onClick={onClose}>
            Check again
          </Button>
          <Button
            type="button"
            size="sm"
            className="flex-1 h-9 text-xs font-semibold gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={onConfirm}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Sign report
          </Button>
        </div>
      </div>
    </Modal>
  );
}
