'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  /** Name for screen readers, when the title is not plain text. */
  label: string;
  side?: 'left' | 'right';
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/** A panel that slides in over the page. Closes with Escape, the X, or a click beside it. */
export function Drawer({ isOpen, onClose, title, label, side = 'right', children, footer, className }: DrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={cn('fixed inset-0 z-50 flex bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150 print:hidden', side === 'right' && 'justify-end')}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn(
          'w-full max-w-md h-full bg-card flex flex-col shadow-xl animate-in duration-200',
          side === 'right' ? 'border-l border-border slide-in-from-right' : 'border-r border-border slide-in-from-left',
          className,
        )}
      >
        <div className="p-4 border-b border-border flex items-center justify-between gap-3">
          {title}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-11 min-w-11 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-border">{footer}</div>}
      </div>
    </div>
  );
}
