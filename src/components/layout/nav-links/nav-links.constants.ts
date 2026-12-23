import type { ComponentType } from 'react';
import { ClipboardList, FilePlus2, FlaskConical, LayoutDashboard, Receipt, Settings, Truck, UserCheck, Users } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}

/** Every page of the app, in menu order. Each role sees only the ones it can open. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'New sample', href: '/reports/new', icon: FilePlus2 },
  { label: 'Sample worklist', href: '/accessions', icon: ClipboardList },
  { label: 'Patients', href: '/patients', icon: Users },
  { label: 'Home collections', href: '/collections', icon: Truck },
  { label: 'Doctors and send-outs', href: '/referrals', icon: UserCheck },
  { label: 'Billing and expenses', href: '/billing', icon: Receipt },
  { label: 'Tests and panels', href: '/panels', icon: FlaskConical },
  { label: 'Settings', href: '/settings', icon: Settings },
];
