'use client';

import { useSyncExternalStore } from 'react';
import { useGetProfile } from '@/features/labs/get-profile/use-get-profile';
import { ROLE_METADATA, ROLE_PERMISSIONS, ROUTE_PERMISSIONS, type AppRole, type Permission } from '@/lib/access-control';

const STORAGE_KEY = 'labos_simulated_role';
const ROLE_CHANGE_EVENT = 'labos-role-change';

/** Every component using the hook follows the same saved preview role, also after a reload and in other tabs. */
function subscribeToPreviewRole(onChange: () => void) {
  window.addEventListener(ROLE_CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(ROLE_CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

const readPreviewRole = () => localStorage.getItem(STORAGE_KEY);
const isAppRole = (value: string | null | undefined): value is AppRole => Boolean(value && value in ROLE_METADATA);

function savePreviewRole(role: AppRole | null) {
  if (role) localStorage.setItem(STORAGE_KEY, role);
  else localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(ROLE_CHANGE_EVENT));
}

/**
 * What the signed-in person may see. The role comes only from the backend profile; until it is known the person has no
 * role and every check denies. The backend enforces the same rules: these checks only hide what would be refused.
 */
export function useRBAC() {
  const { data: profile, isPending: isRolePending } = useGetProfile();
  const savedPreviewRole = useSyncExternalStore(subscribeToPreviewRole, readPreviewRole, () => null);

  const baseRole = isAppRole(profile?.role) ? profile.role : null;
  /** Only the owner may preview other roles. It changes what is shown, never what the account may do. */
  const canSimulate = baseRole === 'OWNER';
  const currentRole = canSimulate && isAppRole(savedPreviewRole) ? savedPreviewRole : baseRole;

  const can = (permission: Permission) => currentRole !== null && ROLE_PERMISSIONS[currentRole].includes(permission);
  const hasRole = (...roles: AppRole[]) => currentRole !== null && roles.includes(currentRole);
  const canAccessRoute = (pathname: string) => {
    const allowedRoles = Object.entries(ROUTE_PERMISSIONS).find(
      ([route]) => route === pathname || (route !== '/' && pathname.startsWith(`${route}/`)),
    )?.[1];
    return !allowedRoles || hasRole(...allowedRoles);
  };

  return {
    currentRole,
    canSimulate,
    isSimulating: currentRole !== baseRole,
    /** True while the profile is loading; gates should wait instead of showing "access denied". */
    isRolePending,
    roleMeta: currentRole ? ROLE_METADATA[currentRole] : null,
    can,
    hasRole,
    canAccessRoute,
    setSimulatedRole: (role: AppRole) => {
      if (canSimulate) savePreviewRole(role);
    },
    resetRole: () => savePreviewRole(null),
  };
}
