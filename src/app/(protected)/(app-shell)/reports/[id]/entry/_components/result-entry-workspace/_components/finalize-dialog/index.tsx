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
    <Modal isOpen={isOpen} onClose={onClose} title="Sign this report?" size="sm">
      <div className="space-y-4">
        <div>
          <p className="text-lg font-semibold wrap-anywhere">{report.patient?.name ?? 'Patient name missing'}</p>
          <p className="text-muted-foreground">Report {report.reportNumber}</p>
        </div>
        {missingTests.length > 0 && (
          <div role="alert" className="rounded-lg bg-caution-wash px-4 py-3 text-caution">
            <p className="font-semibold">
              {missingTests.length === 1 ? '1 test has no result' : `${missingTests.length} tests have no result`}. The report will show “-” for:
            </p>
            <p className="mt-1 max-h-24 overflow-y-auto">{missingTests.join(', ')}</p>
          </div>
        )}
        <p>Check every value first. After signing, a result can only be changed with a recorded amendment.</p>
        <div className="flex gap-2.5">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Check again
          </Button>
          <Button type="button" className="flex-1" onClick={onConfirm}>
            Sign report
          </Button>
        </div>
      </div>
    </Modal>
  );
}
