import type { ComponentType } from 'react';
import { CalendarDays, FlaskConical, Home, Receipt, Settings, Stethoscope, Users } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  /** Stays in sight on a tablet and a phone, where the whole menu does not fit. */
  isMain?: boolean;
}

/** Every page of the menu, in order. Each role sees only the ones it can open. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Today', href: '/', icon: CalendarDays, isMain: true },
  { label: 'Patients', href: '/patients', icon: Users, isMain: true },
  { label: 'Home visits', href: '/collections', icon: Home },
  { label: 'Doctors', href: '/referrals', icon: Stethoscope },
  { label: 'Billing', href: '/billing', icon: Receipt, isMain: true },
  { label: 'Tests', href: '/panels', icon: FlaskConical },
  { label: 'Settings', href: '/settings', icon: Settings },
];

/** So many fit in the narrowest bar beside "New sample" and "More". */
export const MAX_MAIN_ITEMS = 3;
