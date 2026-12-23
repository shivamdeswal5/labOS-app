import { EllipsisCell } from '@/components/shared';
import type { OutsourcedTest } from '@/features/referrals/referrals.interface';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { SendOutActions, type SendOutActionHandlers } from '../send-out-actions';
import { SendOutStatusBadge } from '../send-out-status-badge';

const costOf = (test: OutsourcedTest) => (test.cost === null ? 'Not set' : formatCurrency(test.cost));

/** A table on wide screens, cards on phones. */
export function SendOutList({ tests, ...actions }: SendOutActionHandlers & { tests: OutsourcedTest[] }) {
  return (
    <>
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/40 text-muted-foreground border-b border-border">
            <tr>
              <th className="py-2.5 px-3 font-semibold">Patient</th>
              <th className="py-2.5 px-3 font-semibold">Test</th>
              <th className="py-2.5 px-3 font-semibold">Sent to</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold text-right">Cost</th>
              <th className="py-2.5 px-3" aria-label="Actions" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {tests.map((test) => (
              <tr key={test.id} className="align-top">
                <td className="py-3 px-3">
                  <p className="font-semibold text-foreground">{test.patientName}</p>
                  <p className="font-mono text-muted-foreground">{test.reportNumber}</p>
                </td>
                <td className="py-3 px-3 max-w-56">
                  <EllipsisCell value={test.testName} className="text-foreground" />
                  {test.resultSummary && <EllipsisCell value={test.resultSummary} className="text-muted-foreground" />}
                </td>
                <td className="py-3 px-3">
                  <p className="text-foreground">{test.referenceLabName}</p>
                  <p className="text-muted-foreground">{[test.courierName, test.courierTrackingNumber].filter(Boolean).join(' · ')}</p>
                </td>
                <td className="py-3 px-3 space-y-1">
                  <SendOutStatusBadge status={test.status} />
                  {test.sentAt && <p className="text-muted-foreground whitespace-nowrap">Sent {formatDateTime(test.sentAt)}</p>}
                </td>
                <td className="py-3 px-3 text-right font-mono">{costOf(test)}</td>
                <td className="py-2 px-3">
                  <SendOutActions test={test} {...actions} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="md:hidden space-y-3">
        {tests.map((test) => (
          <li key={test.id} className="p-4 bg-card rounded-xl border border-border shadow-sm space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm text-foreground">{test.patientName}</p>
                <p className="font-mono text-muted-foreground">{test.reportNumber}</p>
              </div>
              <SendOutStatusBadge status={test.status} />
            </div>
            <p className="text-foreground">
              {test.testName} → {test.referenceLabName}
            </p>
            <p className="text-muted-foreground">Cost: {costOf(test)}</p>
            <SendOutActions test={test} {...actions} />
          </li>
        ))}
      </ul>
    </>
  );
}
