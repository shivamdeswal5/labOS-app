import { cn } from '@/lib/utils';
import type { PageContainerProps, PageContainerVariant } from './page-container.interface';

const VARIANT_CLASSES: Record<PageContainerVariant, string> = {
  contained: 'flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8',
  'full-bleed': 'flex-1 w-full p-4 sm:p-6 lg:p-8',
  workspace: 'flex-1 w-full h-[calc(100vh-3.5rem)] max-h-[calc(100vh-3.5rem)] overflow-hidden flex flex-col min-h-0',
};

/** Sizes a signed-in page's content inside the AppShell. */
export function PageContainer({ children, variant = 'contained', className }: PageContainerProps) {
  return (
    <div data-page-variant={variant} className={cn(VARIANT_CLASSES[variant], className)}>
      {children}
    </div>
  );
}
