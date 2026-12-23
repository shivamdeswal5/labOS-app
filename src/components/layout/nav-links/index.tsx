'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './nav-links.constants';

interface NavLinksProps {
  /** Icons only. */
  isCollapsed?: boolean;
  /** Taller rows for fingers. */
  isTouch?: boolean;
  onNavigate?: () => void;
}

/** The menu entry a page belongs to: an open report belongs to the worklist it was opened from. */
function isActiveItem(href: string, pathname: string) {
  if (href === '/') return pathname === '/';
  if (href === '/accessions' && pathname.startsWith('/reports/')) return pathname !== '/reports/new';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ isCollapsed = false, isTouch = false, onNavigate }: NavLinksProps) {
  const pathname = usePathname();
  const { canAccessRoute } = useRBAC();

  return (
    <nav aria-label="Main" className="space-y-0.5">
      {NAV_ITEMS.filter(({ href }) => canAccessRoute(href)).map(({ href, label, icon: Icon }) => {
        const isActive = isActiveItem(href, pathname);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            title={isCollapsed ? label : undefined}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-md font-medium transition-colors',
              isTouch ? 'px-3 py-3 min-h-11 text-sm' : 'px-2.5 py-2 text-xs',
              isActive
                ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground',
              isCollapsed && 'justify-center px-0',
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span className="truncate">{label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
