import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SampleTube } from '@/components/ui/sample-tube';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { formatCurrency } from '@/lib/formatters';
import { areSamplesTaken, billOf, describeTubes, historyOf, isBeforeSamples, tubesOf } from '../../../../visits.formatter';

interface VisitDetailsProps {
  visit: CollectionRequest;
  panels: MasterPanel[];
  /** Missing: this person may not cancel visits. */
  onCancel?: () => void;
}

/** What to take, what to know at the door, and what has happened so far. */
export function VisitDetails({ visit, panels, onCancel }: VisitDetailsProps) {
  const tubes = tubesOf(visit, panels);
  const isTaken = areSamplesTaken(visit);
  const advance = Number(visit.advanceAmount ?? 0);
  const amountDue = Math.max(0, billOf(visit, panels) - advance);

  return (
    <>
      {visit.status === 'CANCELLED' && <p className="rounded-[14px] bg-secondary px-4 py-3.5 font-semibold">Cancelled: {visit.cancellationReason}</p>}
      {visit.isFastingRequired && isBeforeSamples(visit) && (
        <p className="rounded-[14px] bg-caution-wash px-4 py-3.5 text-caution">
          <strong className="font-semibold">Must be fasting.</strong> Nothing but water for 8 hours before the visit.
        </p>
      )}

      <section>
        <h2 className="mb-3 text-xl font-semibold tracking-tight">
          {describeTubes(visit, tubes)}
        </h2>
        <ul>
          {tubes.map((tube) => (
            <li key={tube.key} className="flex items-center gap-4.5 py-2">
              <SampleTube specimen={tube.specimen} level={isTaken ? 1 : 0} />
              <span className="min-w-0 flex-1">
                <strong className="block font-semibold">{tube.name}</strong>
                <span className="block text-muted-foreground">{tube.tests.join(', ')}</span>
                {tube.name !== tube.specimen && <span className="block text-sm text-muted-foreground">{tube.specimen}</span>}
              </span>
              {tube.isMissing && <Badge variant="warning">Did not arrive</Badge>}
              {tube.barcode && <span className="text-sm text-muted-foreground">Label {tube.barcode}</span>}
            </li>
          ))}
        </ul>
      </section>

      {visit.specialInstructions && (
        <section>
          <h2 className="mb-1 text-base font-semibold">Note</h2>
          <p>{visit.specialInstructions}</p>
        </section>
      )}

      {visit.status !== 'CANCELLED' && !visit.reportId && amountDue > 0 && (
        <p>
          <strong className="font-semibold">{formatCurrency(amountDue)} to collect</strong>{' '}
          <span className="text-muted-foreground">
            after the report{advance > 0 && `. ${formatCurrency(advance)} already given`}
          </span>
        </p>
      )}

      <section>
        <h2 className="mb-2.5 text-base font-semibold">So far</h2>
        <dl className="grid grid-cols-[84px_minmax(0,1fr)] gap-x-3.5 gap-y-2">
          {historyOf(visit).map(({ at, text }) => (
            <div key={text} className="contents">
              <dt className="text-muted-foreground">{at}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      {onCancel && isBeforeSamples(visit) && (
        <Button type="button" variant="link" onClick={onCancel} className="px-0 font-normal text-destructive">
          Cancel this visit
        </Button>
      )}
    </>
  );
}
