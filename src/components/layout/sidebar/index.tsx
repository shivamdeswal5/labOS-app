'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PathiqLogo } from '@/components/ui/brand';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { cn } from '@/lib/utils';
import { AccountPanel } from '../account-panel';
import { NavLinks } from '../nav-links';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const isTyping = () => {
  const element = document.activeElement;
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement ||
    element?.getAttribute('contenteditable') === 'true'
  );
};

export function Sidebar({ isCollapsed, onToggleCollapse }: SidebarProps) {
  const { data: lab } = useGetLab();

  // Ctrl+B or "[" folds the menu.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTyping()) return;
      if (event.key === '[' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b')) {
        event.preventDefault();
        onToggleCollapse();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToggleCollapse]);

  const toggleLabel = isCollapsed ? 'Expand menu' : 'Collapse menu';

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col fixed left-0 top-0 h-full z-40 bg-card border-r border-border transition-all duration-200 print:hidden',
        isCollapsed ? 'w-16' : 'w-60',
      )}
    >
      <div className={cn('h-14 flex items-center justify-between border-b border-border bg-muted/40', isCollapsed ? 'px-1.5' : 'px-3.5')}>
        <Link href="/" title="Home">
          <PathiqLogo variant="icon" size={isCollapsed ? 'sm' : 'md'} />
        </Link>
        <button
          type="button"
          onClick={onToggleCollapse}
          title={`${toggleLabel} (Ctrl+B)`}
          aria-label={toggleLabel}
          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {!isCollapsed && lab && (
        <div title={lab.name} className="px-3.5 py-2.5 border-b border-border text-xs font-semibold text-foreground truncate shrink-0">
          {lab.name}
        </div>
      )}

      <div className="px-2 py-3 flex-1 overflow-y-auto">
        <NavLinks isCollapsed={isCollapsed} />
      </div>

      <div className="border-t border-border">
        <AccountPanel isCollapsed={isCollapsed} />
      </div>
    </aside>
  );
}
