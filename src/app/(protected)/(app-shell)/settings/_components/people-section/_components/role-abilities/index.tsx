import { Check, Minus } from 'lucide-react';
import { ROLE_METADATA, ROLE_PERMISSIONS, type Permission } from '@/lib/access-control';

/** Read from the real permissions, so it cannot promise anything else. */
const ABILITIES: { label: string; permission: Permission }[] = [
  { label: 'Register samples', permission: 'REPORTS:CREATE' },
  { label: 'Type results', permission: 'REPORTS:ENTRY' },
  { label: 'Sign reports*', permission: 'REPORTS:FINALIZE' },
  { label: 'Take payments', permission: 'BILLING:INVOICE_CREATE' },
  { label: 'See the month’s money', permission: 'BILLING:PNL_VIEW' },
  { label: 'Go on home visits', permission: 'COLLECTIONS:COLLECT' },
  { label: 'Change tests and prices', permission: 'SETTINGS:TEST_CATALOG' },
  { label: 'Add and remove people', permission: 'SETTINGS:MANAGE_STAFF' },
];
const ROLES = Object.values(ROLE_METADATA);

export function RoleAbilities() {
  return (
    <section className="min-w-0 rounded-[20px] bg-secondary p-4 sm:p-6">
      <h2 className="mb-3 font-semibold">What they can do</h2>
      <dl className="space-y-3 md:hidden">
        {ROLES.map(({ role, badgeLabel, description }) => (
          <div key={role}>
            <dt className="font-semibold">{badgeLabel}</dt>
            <dd className="text-muted-foreground">{description}</dd>
          </div>
        ))}
      </dl>
      <table className="w-full text-left text-sm max-md:hidden">
        <thead>
          <tr className="align-bottom">
            <td />
            {ROLES.map(({ role, badgeLabel }) => (
              <th key={role} scope="col" className="px-1 pb-2 text-center font-semibold">
                {badgeLabel}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ABILITIES.map(({ label, permission }) => (
            <tr key={label}>
              <th scope="row" className="py-2.5 font-normal">
                {label}
              </th>
              {ROLES.map(({ role }) => (
                <td key={role}>
                  {ROLE_PERMISSIONS[role].includes(permission) ? (
                    <Check aria-label="Yes" className="mx-auto size-4.5 text-primary" />
                  ) : (
                    <Minus aria-label="No" className="mx-auto size-4 text-muted-foreground/50" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-muted-foreground">*Only with a medical council registration number.</p>
    </section>
  );
}
