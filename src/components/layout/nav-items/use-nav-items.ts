'use client';

import { usePathname } from 'next/navigation';
import { useRBAC } from '@/hooks/use-rbac';
import { MAX_MAIN_ITEMS, NAV_ITEMS, type NavItem } from './nav-items.constants';

/** An open report belongs to Today, where it was opened. */
const isCurrentPage = (href: string, pathname: string) =>
  href === '/' ? pathname === '/' || pathname.startsWith('/reports/') : pathname === href || pathname.startsWith(`${href}/`);

/** The menu of the signed-in role. `moreItems` go behind "Menu" on a tablet and "More" on a phone. */
export function useNavItems() {
  const pathname = usePathname();
  const { canAccessRoute } = useRBAC();

  const items = NAV_ITEMS.filter(({ href }) => canAccessRoute(href));
  // A role with only a few pages, such as the person who visits homes, sees all of them at once.
  const isMain = (item: NavItem) => items.length <= MAX_MAIN_ITEMS || item.isMain === true;

  return {
    items,
    mainItems: items.filter(isMain),
    moreItems: items.filter((item) => !isMain(item)),
    isCurrent: ({ href }: NavItem) => isCurrentPage(href, pathname),
  };
}
