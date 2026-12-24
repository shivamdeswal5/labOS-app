/**
 * Role-Based Access Control (RBAC) Domain Types & Permission Matrix
 * Aligned with PRD Section 2 Goal 2, Section 6 P1, and NABL ISO 15189 standards
 */

export type AppRole = 'OWNER' | 'PATHOLOGIST' | 'TECHNICIAN' | 'PHLEBOTOMIST';

export type Permission =
  // Reports
  | 'REPORTS:VIEW'
  | 'REPORTS:CREATE'
  | 'REPORTS:ENTRY'
  | 'REPORTS:FINALIZE'
  | 'REPORTS:DELETE'
  // Billing & Finance
  | 'BILLING:INVOICES_VIEW'
  | 'BILLING:INVOICE_CREATE'
  | 'BILLING:EXPENSES_VIEW'
  | 'BILLING:PNL_VIEW'
  // Doctor Referrals & Outsourcing
  | 'REFERRALS:VIEW_OUTSOURCED'
  | 'REFERRALS:DISPATCH_OUTSOURCED'
  | 'REFERRALS:COMMISSIONS_VIEW'
  | 'REFERRALS:SETTLE_COMMISSIONS'
  // Home Collections & Dispatch
  | 'COLLECTIONS:VIEW'
  | 'COLLECTIONS:DISPATCH'
  | 'COLLECTIONS:COLLECT'
  // Master Settings & Catalog
  | 'SETTINGS:LAB_PROFILE'
  | 'SETTINGS:MANAGE_STAFF'
  | 'SETTINGS:TEST_CATALOG';

export interface RoleMetadata {
  role: AppRole;
  displayName: string;
  badgeLabel: string;
  description: string;
}

export const ROLE_METADATA: Record<AppRole, RoleMetadata> = {
  OWNER: {
    role: 'OWNER',
    displayName: 'Lab owner',
    badgeLabel: 'Owner',
    description: 'Everything: samples, billing, doctors, tests, staff and settings.',
  },
  PATHOLOGIST: {
    role: 'PATHOLOGIST',
    displayName: 'Pathologist',
    badgeLabel: 'Pathologist',
    description: 'Checks results and signs reports.',
  },
  TECHNICIAN: {
    role: 'TECHNICIAN',
    displayName: 'Lab technician',
    badgeLabel: 'Technician',
    description: 'Registers patients, enters results, takes payments and plans home visits. Cannot sign reports.',
  },
  PHLEBOTOMIST: {
    role: 'PHLEBOTOMIST',
    displayName: 'Phlebotomist',
    badgeLabel: 'Phlebotomist',
    description: 'Sees home visits and records the samples taken.',
  },
};

/**
 * Authoritative Permission Matrix by Role
 */
export const ROLE_PERMISSIONS: Record<AppRole, Permission[]> = {
  OWNER: [
    'REPORTS:VIEW',
    'REPORTS:CREATE',
    'REPORTS:ENTRY',
    'REPORTS:FINALIZE',
    'REPORTS:DELETE',
    'BILLING:INVOICES_VIEW',
    'BILLING:INVOICE_CREATE',
    'BILLING:EXPENSES_VIEW',
    'BILLING:PNL_VIEW',
    'REFERRALS:VIEW_OUTSOURCED',
    'REFERRALS:DISPATCH_OUTSOURCED',
    'REFERRALS:COMMISSIONS_VIEW',
    'REFERRALS:SETTLE_COMMISSIONS',
    'COLLECTIONS:VIEW',
    'COLLECTIONS:DISPATCH',
    'COLLECTIONS:COLLECT',
    'SETTINGS:LAB_PROFILE',
    'SETTINGS:MANAGE_STAFF',
    'SETTINGS:TEST_CATALOG',
  ],
  PATHOLOGIST: [
    'REPORTS:VIEW',
    'REPORTS:ENTRY',
    'REPORTS:FINALIZE', // Exclusive medical sign-off
    'REFERRALS:VIEW_OUTSOURCED', // Review incoming reference lab results
  ],
  TECHNICIAN: [
    'REPORTS:VIEW',
    'REPORTS:CREATE', // Front-desk intake
    'REPORTS:ENTRY',  // Bench test entry
    'BILLING:INVOICES_VIEW',
    'BILLING:INVOICE_CREATE', // Front-desk cashier invoice & receipt printing
    'REFERRALS:VIEW_OUTSOURCED',
    'REFERRALS:DISPATCH_OUTSOURCED', // Courier manifest dispatch
    'COLLECTIONS:VIEW',
    'COLLECTIONS:DISPATCH',
    'COLLECTIONS:COLLECT',
  ],
  PHLEBOTOMIST: [
    'COLLECTIONS:VIEW',
    'COLLECTIONS:COLLECT',
  ],
};

/**
 * Route-Level Authorization Gate
 * Maps top-level pathnames to authorized roles
 */
export const ROUTE_PERMISSIONS: Record<string, AppRole[]> = {
  '/': ['OWNER', 'PATHOLOGIST', 'TECHNICIAN'],
  '/reports/new': ['OWNER', 'TECHNICIAN'],
  '/messages': ['OWNER', 'PATHOLOGIST', 'TECHNICIAN'],
  '/patients': ['OWNER', 'PATHOLOGIST', 'TECHNICIAN'],
  '/collections': ['OWNER', 'TECHNICIAN', 'PHLEBOTOMIST'],
  '/referrals': ['OWNER', 'PATHOLOGIST', 'TECHNICIAN'],
  '/billing': ['OWNER', 'TECHNICIAN'],
  '/panels': ['OWNER'],
  '/settings': ['OWNER'],
};

/** The first page a role works on; Today is refused to phlebotomists. */
export const homeRouteFor = (role: AppRole | null): string => (role === 'PHLEBOTOMIST' ? '/collections' : '/');
