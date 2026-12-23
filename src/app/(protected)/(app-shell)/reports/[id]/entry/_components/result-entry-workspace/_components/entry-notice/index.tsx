import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EntryNoticeContent {
  type: 'success' | 'error';
  text: string;
}

interface EntryNoticeProps {
  notice: EntryNoticeContent | null;
  onDismiss: () => void;
}

/** Stays until dismissed or replaced: a failed save must not disappear before it is read. */
export function EntryNotice({ notice, onDismiss }: EntryNoticeProps) {
  if (!notice) return null;
  const isError = notice.type === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'p-3 rounded-lg border text-sm flex items-center justify-between gap-3',
        isError
          ? 'bg-destructive/10 text-destructive border-destructive/20'
          : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
      )}
    >
      <span className="flex items-center gap-2">
        <Icon className="w-4 h-4 shrink-0" />
        {notice.text}
      </span>
      <button type="button" onClick={onDismiss} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
