import type { ReactNode } from 'react';

interface SectionColumnsProps {
  previewTitle: string;
  /** What the patient or the staff will see. */
  preview: ReactNode;
  children: ReactNode;
}

/** The settings, and beside them what they change. */
export function SectionColumns({ previewTitle, preview, children }: SectionColumnsProps) {
  return (
    <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
      <div className="min-w-0">{children}</div>
      <section className="min-w-0 rounded-[20px] bg-secondary p-4 sm:p-6">
        <h2 className="mb-4 font-semibold">{previewTitle}</h2>
        {preview}
      </section>
    </div>
  );
}
