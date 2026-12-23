'use client';

import { Drawer } from '@/components/ui/drawer';
import { PathiqLogo } from '@/components/ui/brand';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import { AccountPanel } from '../account-panel';
import { NavLinks } from '../nav-links';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const { data: lab } = useGetLab();

  return (
    <div className="md:hidden">
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        side="left"
        label="Menu"
        className="w-72 max-w-[80vw]"
        title={
          <div className="flex items-center gap-2 min-w-0">
            <PathiqLogo variant="icon" size="md" />
            <span className="text-xs font-semibold text-foreground truncate">{lab?.name}</span>
          </div>
        }
        footer={<AccountPanel />}
      >
        <div className="p-2">
          <NavLinks isTouch onNavigate={onClose} />
        </div>
      </Drawer>
    </div>
  );
}
