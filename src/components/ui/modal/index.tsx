'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useDialog } from '@/hooks/use-dialog';
import { cn } from '@/lib/utils';
import { Button } from '../button';

const emptySubscribe = () => () => {};

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  className?: string;
  contentClassName?: string;
  showCloseButton?: boolean;
  /** Prints the dialog's content alone: the page behind it and the title bar are left out. */
  isPrintable?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  full: 'max-w-5xl',
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  className,
  contentClassName,
  showCloseButton = true,
  isPrintable = false,
}: ModalProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const panelRef = useDialog(isOpen, onClose);

  if (!isOpen || !isMounted) return null;

  return createPortal(
    <div
      data-printable-area={isPrintable || undefined}
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-deep/45 p-4 animate-fade-in',
        isPrintable && 'printable-modal-backdrop',
      )}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        tabIndex={-1}
        className={cn(
          'flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-3xl bg-card shadow-sheet outline-none',
          SIZE_CLASSES[size],
          isPrintable && 'printable-modal-content',
          className,
        )}
      >
        {(title || showCloseButton) && (
          <div className="flex items-start justify-between gap-3 pt-4 pr-3 pb-2 pl-5 print:hidden">
            <div className="pt-1.5">
              {title && <h2 className="text-lg font-semibold">{title}</h2>}
              {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
            </div>
            {showCloseButton && (
              <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close">
                <X className="size-5" />
              </Button>
            )}
          </div>
        )}
        <div className={cn('flex-1 overflow-y-auto', contentClassName ?? 'p-5')}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}
