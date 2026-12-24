import { Check, Dot } from 'lucide-react';
import { cn } from '@/lib/utils';

export const PASSWORD_RULES = [
  { label: '8 characters or more', isMet: (password: string) => password.length >= 8 },
  { label: 'A capital letter', isMet: (password: string) => /[A-Z]/.test(password) },
  { label: 'A number', isMet: (password: string) => /[0-9]/.test(password) },
];

/** Which password rules are met so far. The schema is what refuses a weak one. */
export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {PASSWORD_RULES.map(({ label, isMet }) => {
        const Icon = isMet(password) ? Check : Dot;
        return (
          <li key={label} className={cn('flex items-center gap-1', isMet(password) ? 'font-semibold text-signed' : 'text-muted-foreground')}>
            <Icon className="size-4" />
            {label}
          </li>
        );
      })}
    </ul>
  );
}
