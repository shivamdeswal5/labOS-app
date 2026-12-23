'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Menu, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';
import { PlanBadge } from './_components/plan-badge';

interface HeaderProps {
  isSidebarCollapsed: boolean;
  onOpenMobileNav: () => void;
  onOpenCommandPalette: () => void;
  onOpenActivity: () => void;
  unreadCount: number;
}

const KEY_CLASS = 'font-mono text-[10px] px-1 py-0.5 bg-card border border-border rounded text-muted-foreground';

export function Header({ isSidebarCollapsed, onOpenMobileNav, onOpenCommandPalette, onOpenActivity, unreadCount }: HeaderProps) {
  const pathname = usePathname();
  const { can } = useRBAC();

  return (
    <header
      className={cn(
        'fixed top-0 right-0 left-0 h-14 z-30 bg-card border-b border-border shadow-xs transition-all duration-200 flex items-center justify-between gap-3 px-4 md:px-6 print:hidden',
        isSidebarCollapsed ? 'md:left-16' : 'md:left-60',
      )}
    >
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open menu"
          className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between h-9 px-3 bg-muted/60 hover:bg-muted border border-border/80 rounded-md text-xs text-muted-foreground transition-colors"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            Search or go to…
          </span>
          <span className="hidden sm:flex items-center gap-1">
            <kbd className={KEY_CLASS}>Ctrl</kbd>
            <kbd className={KEY_CLASS}>K</kbd>
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <PlanBadge />
        {can('REPORTS:CREATE') && pathname !== '/reports/new' && (
          <Button asChild size="sm" className="h-8 gap-1.5 text-xs font-semibold">
            <Link href="/reports/new" aria-label="New sample">
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New sample</span>
            </Link>
          </Button>
        )}
        <button
          type="button"
          onClick={onOpenActivity}
          aria-label={unreadCount > 0 ? `Lab activity, ${unreadCount} new` : 'Lab activity'}
          title="Lab activity"
          className="relative p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          <Bell className={cn('w-4 h-4', unreadCount > 0 && 'text-primary')} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 flex items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white px-1">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
