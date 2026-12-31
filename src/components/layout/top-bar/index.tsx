'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Menu, Plus, Search, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { useRBAC } from '@/hooks/use-rbac';
import type { Permission } from '@/lib/access-control';
import { cn } from '@/lib/utils';
import { useRealtime } from '@/providers/realtime-provider';
import { AccountPanel } from '../account-panel';
import { useNavItems } from '../nav-items/use-nav-items';

interface PageAction {
  label: string;
  href: string;
  permission: Permission;
  /** The page itself shows the more important button. */
  isQuiet?: true;
}

interface TopBarProps {
  onOpenSearch: () => void;
  onOpenActivity: () => void;
}

const MENU_ID = 'main-menu';
const ACCOUNT_ID = 'account-menu';

/** The main button of the bar: what people come to a page to add. */
const NEW_SAMPLE: PageAction = { label: 'New sample', href: '/reports/new', permission: 'REPORTS:CREATE' };
const PAGE_ACTIONS: Record<string, PageAction> = {
  // The opened patient has a "New sample" button of their own.
  '/patients': { ...NEW_SAMPLE, label: 'New patient', isQuiet: true },
  '/collections': { label: 'Book a visit', href: '/collections?new=visit', permission: 'COLLECTIONS:DISPATCH' },
  '/billing': { label: 'Add spending', href: '/billing?new=spending', permission: 'BILLING:EXPENSES_VIEW', isQuiet: true },
  '/panels': { label: 'Add a test', href: '/panels?new=test', permission: 'SETTINGS:TEST_CATALOG', isQuiet: true },
  '/referrals': { label: 'Add a doctor', href: '/referrals?new=doctor', permission: 'DOCTORS:EDIT', isQuiet: true },
};

/**
 * The deep bar on every signed-in page. It stays at the top, except on a phone, where the `BottomBar`
 * stays instead. An opened record has its own bar on a phone: two bars would take a fifth of the screen.
 */
export function TopBar({ onOpenSearch, onOpenActivity }: TopBarProps) {
  const pathname = usePathname();
  const { data: lab } = useGetLab();
  const { can } = useRBAC();
  const action = PAGE_ACTIONS[pathname] ?? NEW_SAMPLE;
  const { unreadCount } = useRealtime();
  const { items, moreItems, isCurrent } = useNavItems();

  return (
    <header data-top-bar className="flex min-h-14 items-center gap-1 bg-deep pr-2 pl-5 text-deep-foreground sm:sticky sm:top-0 sm:z-40 sm:min-h-18 sm:gap-2 sm:px-6 max-sm:in-[body:has([data-record-open])]:hidden print:hidden">
      <Link
        href="/"
        title={lab?.name}
        className="mr-auto min-w-0 truncate font-semibold sm:mr-3 sm:max-w-64 sm:leading-tight sm:whitespace-normal sm:pl-2 sm:text-[17px]"
      >
        {lab?.name}
      </Link>

      <nav aria-label="Main" className="hidden flex-1 items-center sm:flex">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isCurrent(item) ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-10 items-center rounded-md px-3 whitespace-nowrap text-deep-muted hover:text-white aria-[current]:bg-white/10 aria-[current]:font-semibold aria-[current]:text-white',
              moreItems.includes(item) && 'hidden lg:inline-flex',
            )}
          >
            {item.label}
          </Link>
        ))}
        {moreItems.length > 0 && (
          <>
            <Button type="button" variant="ghost" popoverTarget={MENU_ID} className="px-3 text-deep-muted hover:bg-white/10 hover:text-white lg:hidden">
              <Menu className="size-4.5" />
              Menu
            </Button>
            <Popover id={MENU_ID} label="More pages" className="w-56">
              {moreItems.map((item) => (
                <Link key={item.href} href={item.href} className="flex min-h-11 items-center gap-3 rounded-lg px-3 hover:bg-accent">
                  <item.icon className="size-5 text-primary" />
                  {item.label}
                </Link>
              ))}
            </Popover>
          </>
        )}
      </nav>

      <Button type="button" variant="ghost" size="icon" onClick={onOpenSearch} aria-label="Search" title="Search (Ctrl+K)" className="hover:bg-white/10">
        <Search className="size-5" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onOpenActivity}
        aria-label={unreadCount > 0 ? `Lab activity, ${unreadCount} new` : 'Lab activity'}
        title="Lab activity"
        className="relative hover:bg-white/10"
      >
        <Bell className="size-5" />
        {unreadCount > 0 && <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full border-2 border-deep bg-mint" />}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        popoverTarget={ACCOUNT_ID}
        aria-label="Your account"
        title="Your account"
        className="hidden hover:bg-white/10 sm:inline-flex"
      >
        <UserRound className="size-5" />
      </Button>
      <Popover id={ACCOUNT_ID} label="Your account" className="w-80 p-4">
        <AccountPanel />
      </Popover>

      {can(action.permission) && pathname !== action.href && (
        <Button asChild variant={action.isQuiet ? 'onDeep' : 'mint'} className="ml-1 hidden sm:inline-flex">
          <Link href={action.href} aria-label={action.label} title={action.label}>
            <Plus className="size-4.5" />
            <span className="hidden md:inline">{action.label}</span>
          </Link>
        </Button>
      )}
    </header>
  );
}
