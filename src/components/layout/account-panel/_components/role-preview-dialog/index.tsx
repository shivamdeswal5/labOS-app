'use client';

import { Check } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { useRBAC } from '@/hooks/use-rbac';
import { ROLE_METADATA } from '@/lib/access-control';
import { cn } from '@/lib/utils';

interface RolePreviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RolePreviewDialog({ isOpen, onClose }: RolePreviewDialogProps) {
  const { currentRole, setSimulatedRole, resetRole } = useRBAC();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="View as another role"
      description="See LabOS the way your team sees it. This changes what you see, not what your account may do."
    >
      <div className="space-y-2">
        {Object.values(ROLE_METADATA).map(({ role, displayName, description }) => (
          <button
            key={role}
            type="button"
            aria-pressed={role === currentRole}
            onClick={() => {
              if (role === 'OWNER') resetRole();
              else setSimulatedRole(role);
              onClose();
            }}
            className={cn(
              'w-full p-3.5 rounded-lg border text-left flex items-start justify-between gap-3 transition-colors',
              role === currentRole ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50',
            )}
          >
            <span>
              <span className="block text-sm font-semibold text-foreground">{displayName}</span>
              <span className="block text-xs text-muted-foreground mt-0.5">{description}</span>
            </span>
            {role === currentRole && <Check aria-label="Current" className="w-4 h-4 text-primary shrink-0" />}
          </button>
        ))}
      </div>
    </Modal>
  );
}
