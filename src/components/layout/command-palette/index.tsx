'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import { ClipboardList, Search, Users } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { useRBAC } from '@/hooks/use-rbac';
import { NAV_ITEMS } from '../nav-items/nav-items.constants';

interface CommandPaletteProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const SEARCHES = [
  { href: '/', label: 'Find reports matching', icon: ClipboardList },
  { href: '/patients', label: 'Find patients matching', icon: Users },
] as const;

const ITEM_CLASS =
  'flex items-center gap-2.5 px-2.5 py-2 min-h-11 rounded-lg text-base text-foreground cursor-pointer data-[selected=true]:bg-accent';

/** Ctrl+K: search samples or patients from any page, or jump to a page this role can open. */
export function CommandPalette({ isOpen, onOpenChange }: CommandPaletteProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!isOpen);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onOpenChange]);

  return (
    <Modal isOpen={isOpen} onClose={() => onOpenChange(false)} size="xl" showCloseButton={false} contentClassName="p-0">
      <PaletteContent onClose={() => onOpenChange(false)} />
    </Modal>
  );
}

function PaletteContent({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { canAccessRoute } = useRBAC();
  const [text, setText] = useState('');
  const query = text.trim();

  const goTo = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <Command label="Search or go to a page" loop>
      <div className="flex items-center gap-2 px-3 border-b border-border">
        <Search className="size-5 text-muted-foreground shrink-0" />
        <Command.Input
          autoFocus
          value={text}
          onValueChange={setText}
          placeholder="Patient name, phone or report number, or a page"
          className="h-14 w-full bg-transparent text-base placeholder:text-muted-foreground focus-visible:outline-none"
        />
      </div>
      <Command.List className="max-h-80 overflow-y-auto p-2">
        <Command.Empty className="py-6 text-center text-sm text-muted-foreground">No page with that name.</Command.Empty>
        {query && (
          <Command.Group heading="Search" forceMount className="text-sm text-muted-foreground">
            {SEARCHES.filter(({ href }) => canAccessRoute(href)).map(({ href, label, icon: Icon }) => (
              <Command.Item
                key={href}
                forceMount
                value={`search ${href}`}
                onSelect={() => goTo(`${href}?${new URLSearchParams({ search: query })}`)}
                className={ITEM_CLASS}
              >
                <Icon className="size-5 text-primary shrink-0" />
                {label} “{query}”
              </Command.Item>
            ))}
          </Command.Group>
        )}
        <Command.Group heading="Go to" className="text-sm text-muted-foreground">
          {NAV_ITEMS.filter(({ href }) => canAccessRoute(href)).map(({ href, label, icon: Icon }) => (
            <Command.Item key={href} value={label} onSelect={() => goTo(href)} className={ITEM_CLASS}>
              <Icon className="size-5 text-muted-foreground shrink-0" />
              {label}
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command>
  );
}
