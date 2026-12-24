'use client';

import { useEffect, useRef } from 'react';

/** What every panel over the page does: Escape closes it, focus moves in, and back to where it was afterwards. */
export function useDialog(isOpen: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const openedFrom = document.activeElement;
    const panel = panelRef.current;
    // A field inside the panel may have taken the focus already.
    if (panel && !panel.contains(openedFrom)) panel.focus();
    return () => {
      if (openedFrom instanceof HTMLElement) openedFrom.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return panelRef;
}
