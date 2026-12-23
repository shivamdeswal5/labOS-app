import type { ReactNode } from 'react';

interface StepFrameProps {
  title: string;
  description: string;
  children: ReactNode;
  /** The buttons at the bottom. */
  actions: ReactNode;
}

/** The look every step of the setup shares. */
export function StepFrame({ title, description, children, actions }: StepFrameProps) {
  return (
    <>
      <div className="px-6 py-5 border-b border-border">
        <h1 className="text-base font-semibold text-foreground">{title}</h1>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <div className="px-6 py-5 space-y-4">{children}</div>
      <div className="px-6 py-4 flex flex-wrap items-center justify-end gap-2 border-t border-border">{actions}</div>
    </>
  );
}
