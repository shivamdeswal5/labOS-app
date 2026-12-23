import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NoticeMessage {
  tone: 'success' | 'error';
  text: ReactNode;
}

interface NoticeProps {
  notice: NoticeMessage | null;
  onDismiss: () => void;
}

/** The result of an action, shown until it is dismissed or replaced, so a failure cannot vanish unread. */
export function Notice({ notice, onDismiss }: NoticeProps) {
  if (!notice) return null;
  const isError = notice.tone === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'flex items-start justify-between gap-3 p-3 rounded-lg border text-sm',
        isError
          ? 'bg-destructive/10 border-destructive/20 text-destructive'
          : 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-200',
      )}
    >
      <span>{notice.text}</span>
      <button type="button" onClick={onDismiss} aria-label="Dismiss" className="p-0.5 opacity-70 hover:opacity-100">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
