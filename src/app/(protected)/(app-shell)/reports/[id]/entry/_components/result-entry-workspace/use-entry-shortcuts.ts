import { useEffect } from 'react';

interface EntryShortcuts {
  /** Undefined while the action is not possible. */
  onSave: (() => void) | undefined;
  onSign: (() => void) | undefined;
}

/** Ctrl+S saves and Ctrl+Enter signs (Cmd on a Mac). The browser's own "Save page" never opens on this screen. */
export function useEntryShortcuts({ onSave, onSign }: EntryShortcuts): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      const isSave = event.key.toLowerCase() === 's';
      if (!isSave && event.key !== 'Enter') return;

      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (isSave) onSave?.();
      else onSign?.();
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [onSave, onSign]);
}
