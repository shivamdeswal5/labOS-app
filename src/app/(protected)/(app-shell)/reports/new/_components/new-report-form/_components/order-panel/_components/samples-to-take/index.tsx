import { SampleTube } from '@/components/ui/sample-tube';
import type { MasterPanel } from '@/features/panels/panels.interface';

/** What to draw from the patient, in the lab's own words. Tests that share a tube are listed once. */
export function SamplesToTake({ panels }: { panels: MasterPanel[] }) {
  const specimens = [
    ...new Set(panels.flatMap((panel) => (panel.specimens.length > 0 ? panel.specimens : ['Sample not set for one of the tests']))),
  ];

  return (
    <div className="rounded-xl bg-secondary p-4">
      <h2 className="text-lg font-semibold">Samples to take</h2>
      <ul className="mt-3 space-y-3">
        {specimens.map((specimen) => (
          <li key={specimen} className="flex animate-fade-in items-center gap-3">
            <SampleTube specimen={specimen} />
            <span className="leading-snug">{specimen}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
