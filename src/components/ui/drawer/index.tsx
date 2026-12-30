'use client';

import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useDialog } from '@/hooks/use-dialog';
import { cn } from '@/lib/utils';
import { Button } from '../button';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** A longer task: on a phone it takes the whole screen. */
  isFullOnPhone?: boolean;
  children: ReactNode;
}

/** A panel over the page: from the right on a computer, from below on a phone. Closes with Escape, the X, or a click beside it. */
export function Drawer({ isOpen, onClose, title, description, isFullOnPhone, children }: DrawerProps) {
  const panelRef = useDialog(isOpen, onClose);
  if (!isOpen) return null;

  // Outside the page: a layer of the page itself could otherwise lie over it.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-deep/45 animate-fade-in print:hidden"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          'flex w-full flex-col bg-card outline-none animate-slide-up sm:h-full sm:max-h-none sm:w-120 sm:rounded-none sm:animate-slide-left',
          isFullOnPhone ? 'h-dvh' : 'max-h-[92dvh] rounded-t-3xl',
        )}
      >
        <div className="flex items-start justify-between gap-3 py-4 pr-3 pl-5 sm:pt-6 sm:pr-5 sm:pl-8">
          <div>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl sm:font-medium">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="size-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-6 has-data-drawer-foot:pb-0 sm:px-8">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/** The buttons of a drawer: always in sight, below what scrolls. */
export function DrawerFoot({ children }: { children: ReactNode }) {
  return (
    <div data-drawer-foot className="sticky bottom-0 z-10 space-y-3 bg-card pt-3 pb-[calc(20px+env(safe-area-inset-bottom))]">{children}</div>
  );
}
