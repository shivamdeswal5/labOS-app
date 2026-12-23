import Link from 'next/link';
import { Receipt, Truck, UserCheck, Users } from 'lucide-react';
import { useRBAC } from '@/hooks/use-rbac';

const SHORTCUTS = [
  { href: '/patients', title: 'Patients', detail: 'Find a patient, past reports and result trends.', icon: Users },
  { href: '/referrals', title: 'Doctors and send-outs', detail: 'Referring doctors and tests sent to other labs.', icon: UserCheck },
  { href: '/billing', title: 'Billing and expenses', detail: 'Bills, payments and what the lab spends.', icon: Receipt },
  { href: '/collections', title: 'Home collections', detail: 'Book a visit and follow the sample to the lab.', icon: Truck },
] as const;

/** Links to the pages this role can open. */
export function ShortcutTiles() {
  const { canAccessRoute } = useRBAC();

  return (
    <nav aria-label="Shortcuts" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {SHORTCUTS.filter(({ href }) => canAccessRoute(href)).map(({ href, title, detail, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="p-4 rounded-lg border border-border bg-card hover:bg-muted/40 hover:border-primary/40 transition-colors space-y-2"
        >
          <Icon className="w-4 h-4 text-primary" />
          <div className="text-sm font-semibold text-foreground">{title}</div>
          <p className="text-xs text-muted-foreground">{detail}</p>
        </Link>
      ))}
    </nav>
  );
}
