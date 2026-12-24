import type { ReactNode } from 'react';

/**
 * - contained: centred, max width (forms, detail pages)
 * - full-bleed: full width with padding (tables, ledgers)
 */
export type PageContainerVariant = 'contained' | 'full-bleed';

export interface PageContainerProps {
  children: ReactNode;
  variant?: PageContainerVariant;
  className?: string;
}
