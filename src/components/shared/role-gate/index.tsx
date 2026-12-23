'use client';

import type { ReactNode } from 'react';
import { useRBAC } from '@/hooks/use-rbac';
import type { AppRole, Permission } from '@/lib/access-control';
import { AccessDeniedView } from '@/components/shared/access-denied';

interface RoleGateProps {
  allowedRoles?: AppRole[];
  permission?: Permission;
  fallback?: ReactNode;
  showDeniedView?: boolean;
  children: ReactNode;
}

/**
 * Declarative Role & Permission Gating Component
 * Controls visibility of sensitive UI blocks and entire workstations.
 */
export function RoleGate({
  allowedRoles,
  permission,
  fallback,
  showDeniedView = false,
  children,
}: RoleGateProps) {
  const { hasRole, can, isRolePending } = useRBAC();

  // Neither show nor deny while the role is still loading, to avoid flashing "access denied".
  if (isRolePending) return null;

  let isAuthorized = true;

  if (allowedRoles && allowedRoles.length > 0) {
    isAuthorized = hasRole(...allowedRoles);
  }

  if (isAuthorized && permission) {
    isAuthorized = can(permission);
  }

  if (!isAuthorized) {
    if (fallback !== undefined) {
      return <>{fallback}</>;
    }
    if (showDeniedView) {
      return <AccessDeniedView requiredRoles={allowedRoles} />;
    }
    return null;
  }

  return <>{children}</>;
}
