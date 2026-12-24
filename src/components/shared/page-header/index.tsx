import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Only on a page opened from another one. The menu is the way back from a main page. */
  back?: { label: string; href: string };
  actions?: ReactNode;
}

/** The deep top of a page inside a `PageContainer`: it reaches the menu above, and its shadow colours both edges of the window. */
export function PageHeader({ title, subtitle, back, actions }: PageHeaderProps) {
  return (
    <div className="-mx-4 -mt-4 bg-deep px-5 shadow-[0_0_0_100vmax_var(--color-deep)] [clip-path:inset(0_-100vmax)] pt-2 pb-6 text-deep-foreground sm:-mx-6 sm:-mt-6 sm:px-8 sm:pt-4 sm:pb-8 lg:-mx-8 lg:-mt-8 print:hidden">
      {back && (
        <Link href={back.href} className="-ml-1.5 inline-flex min-h-11 items-center gap-1 pr-2 text-deep-muted hover:text-white">
          <ChevronLeft className="size-5" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-[28px] leading-tight font-medium tracking-tight wrap-anywhere sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1.5 text-deep-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
