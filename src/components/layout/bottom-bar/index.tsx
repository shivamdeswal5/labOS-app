'use client';

import type { ComponentType } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Ellipsis, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRBAC } from '@/hooks/use-rbac';
import { useNavItems } from '../nav-items/use-nav-items';

/** The pages used most, within reach of a thumb. Pages inside a report and an opened record (`SplitPage`) have their own bar instead. */
export function BottomBar() {
  const pathname = usePathname();
  const { can } = useRBAC();
  const { mainItems, isCurrent } = useNavItems();
  if (pathname.startsWith('/reports/')) return null;

  // "New sample" stands in the middle.
  const half = Math.ceil((mainItems.length + 1) / 2);
  const toTab = (item: (typeof mainItems)[number]) => <BarTab key={item.href} {...item} isCurrent={isCurrent(item)} />;

  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-30 flex items-center bg-card px-1.5 pt-1 pb-[calc(6px+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-border)] in-[body:has([data-record-open])]:hidden sm:hidden print:hidden"
    >
      {mainItems.slice(0, half).map(toTab)}
      {can('REPORTS:CREATE') && (
        <Button asChild className="mx-1.5 h-13 w-15 rounded-[18px] p-0">
          <Link href="/reports/new" aria-label="New sample">
            <Plus className="size-6.5" />
          </Link>
        </Button>
      )}
      {mainItems.slice(half).map(toTab)}
      <BarTab href="/more" label="More" icon={Ellipsis} isCurrent={pathname === '/more'} />
    </nav>
  );
}

interface BarTabProps {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  isCurrent: boolean;
}

function BarTab({ href, label, icon: Icon, isCurrent }: BarTabProps) {
  return (
    <Link
      href={href}
      aria-current={isCurrent ? 'page' : undefined}
      className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-sm text-muted-foreground aria-[current]:font-semibold aria-[current]:text-primary"
    >
      <Icon className="size-5.5" />
      {label}
    </Link>
  );
}
