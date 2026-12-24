import { cn } from '@/lib/utils';
import type { PageContainerProps, PageContainerVariant } from './page-container.interface';

const VARIANT_CLASSES: Record<PageContainerVariant, string> = {
  contained: 'flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8',
  'full-bleed': 'flex-1 w-full p-4 sm:p-6 lg:p-8',
};

/** Sizes the content of a page that is not in the new design yet. A new page uses `PageHero` and `WorkSheet`. */
export function PageContainer({ children, variant = 'contained', className }: PageContainerProps) {
  return (
    <div className={cn(VARIANT_CLASSES[variant], className)}>
      {children}
    </div>
  );
}
