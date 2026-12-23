import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const RULES = [
  { label: '8+ chars', isMet: (password: string) => password.length >= 8 },
  { label: 'Uppercase', isMet: (password: string) => /[A-Z]/.test(password) },
  { label: 'Number', isMet: (password: string) => /[0-9]/.test(password) },
];

/** Which password rules are met so far. The schema is what refuses a weak one. */
export function PasswordRules({ password }: { password: string }) {
  if (!password) return null;
  return (
    <ul className="flex gap-3 text-[11px] px-0.5">
      {RULES.map(({ label, isMet }) => (
        <li
          key={label}
          className={cn(
            'flex items-center gap-1',
            isMet(password) ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-muted-foreground',
          )}
        >
          <CheckCircle2 className="w-3 h-3" /> {label}
        </li>
      ))}
    </ul>
  );
}
