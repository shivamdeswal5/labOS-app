import type { ReportLetterhead as Letterhead } from '@/features/reports/reports.interface';

export const DEFAULT_ACCENT_COLOR = '#0f766e';

export interface ReportLetterheadProps {
  lab: Partial<Pick<Letterhead, 'name' | 'address' | 'phoneNumbers' | 'accentColor' | 'tagline' | 'logoUrl'>> | undefined;
}

/** The lab's name, address and phone as printed on top of every report. */
export function ReportLetterhead({ lab }: ReportLetterheadProps) {
  const accentColor = lab?.accentColor || DEFAULT_ACCENT_COLOR;
  const phones = lab?.phoneNumbers?.filter(Boolean).join(' / ');

  return (
    <div className="flex items-start gap-3 pb-4 border-b-2 bg-white text-zinc-900" style={{ borderColor: accentColor }}>
      {lab?.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- image data, nothing for Next to optimise
        <img src={lab.logoUrl} alt="" className="size-14 shrink-0 object-contain" />
      ) : (
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded text-white flex items-center justify-center font-bold text-lg shrink-0"
          style={{ backgroundColor: accentColor }}
        >
          {lab?.name?.trim().charAt(0).toUpperCase()}
        </div>
      )}
      <div className="min-w-0">
        <p className="font-bold text-lg sm:text-xl uppercase tracking-tight" style={{ color: accentColor }}>
          {lab?.name}
        </p>
        {lab?.tagline && <p className="text-xs text-zinc-600">{lab.tagline}</p>}
        <p className="text-xs text-zinc-600">{lab?.address}</p>
        {phones && <p className="text-xs text-zinc-600">Phone: {phones}</p>}
      </div>
    </div>
  );
}
