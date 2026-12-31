import { CreditCard, FileText, FlaskConical, MessageSquare, Signature, UserRound, UsersRound, type LucideIcon } from 'lucide-react';
import type { AppRole } from '@/lib/access-control';

export type SectionId = 'profile' | 'branding' | 'signatures' | 'team' | 'messages' | 'billing' | 'account';

interface Section {
  id: SectionId;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  roles: AppRole[];
}

/** The parts of Settings. A pathologist comes here to add their own signature. */
export const SECTIONS: Section[] = [
  { id: 'profile', title: 'Lab details', subtitle: 'Name, address, phone, logo', icon: FlaskConical, roles: ['OWNER'] },
  { id: 'branding', title: 'Reports on paper', subtitle: 'Letterhead, spacing, colour', icon: FileText, roles: ['OWNER'] },
  { id: 'signatures', title: 'Who signs', subtitle: 'Names and signatures', icon: Signature, roles: ['OWNER', 'PATHOLOGIST'] },
  { id: 'team', title: 'People', subtitle: 'Who can use the app', icon: UsersRound, roles: ['OWNER'] },
  { id: 'messages', title: 'Messages', subtitle: 'Sent to patients and doctors', icon: MessageSquare, roles: ['OWNER', 'PATHOLOGIST', 'TECHNICIAN'] },
  { id: 'billing', title: 'Plan and payments', subtitle: 'What you pay for Pathiq', icon: CreditCard, roles: ['OWNER'] },
  { id: 'account', title: 'Your account', subtitle: 'Name, password, sign out', icon: UserRound, roles: ['OWNER', 'PATHOLOGIST', 'TECHNICIAN'] },
];
