import type { ReactNode } from 'react';

/**
 * - contained: centred, max width (forms, detail pages)
 * - full-bleed: full width with padding (tables, ledgers)
 * - workspace: fills the screen below the header and scrolls inside itself (editors)
 */
export type PageContainerVariant = 'contained' | 'full-bleed' | 'workspace';

export interface PageContainerProps {
  children: ReactNode;
  variant?: PageContainerVariant;
  className?: string;
}
