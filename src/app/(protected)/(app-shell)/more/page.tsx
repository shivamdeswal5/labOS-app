'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { AccountPanel } from '@/components/layout/account-panel';
import { useNavItems } from '@/components/layout/nav-items/use-nav-items';
import { PageHero } from '@/components/layout/page-hero';
import { WorkSheet } from '@/components/layout/work-sheet';

/** On a phone: the pages that do not fit in the bar at the bottom, and the account. */
export default function MorePage() {
  const { moreItems } = useNavItems();

  return (
    <>
      <PageHero>
        <h1 className="text-[36px] leading-tight font-medium tracking-tight">More</h1>
      </PageHero>
      <WorkSheet className="pt-3">
        <nav aria-label="More pages">
          {moreItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex min-h-17 items-center gap-4 px-5 font-semibold active:bg-accent">
              <span className="flex size-11 items-center justify-center rounded-[13px] bg-chosen text-primary">
                <Icon className="size-5.5" />
              </span>
              <span className="flex-1">{label}</span>
              <ChevronRight className="size-5 text-primary" />
            </Link>
          ))}
        </nav>
        <div className="mx-5 mt-3 border-t border-line py-5 sm:max-w-md">
          <AccountPanel />
        </div>
      </WorkSheet>
    </>
  );
}
