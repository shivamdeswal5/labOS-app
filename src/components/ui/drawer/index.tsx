'use client';

import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useDialog } from '@/hooks/use-dialog';
import { Button } from '../button';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

/** A panel over the page: from the right on a computer, from below on a phone. Closes with Escape, the X, or a click beside it. */
export function Drawer({ isOpen, onClose, title, description, children }: DrawerProps) {
  const panelRef = useDialog(isOpen, onClose);
  if (!isOpen) return null;

  return (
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
        className="flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-card outline-none animate-slide-up sm:h-full sm:max-h-none sm:w-120 sm:rounded-none sm:animate-slide-left"
      >
        <div className="flex items-start justify-between gap-3 py-4 pr-3 pl-5 sm:pt-6 sm:pr-5 sm:pl-8">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="size-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-6 sm:px-8">{children}</div>
      </div>
    </div>
  );
}
