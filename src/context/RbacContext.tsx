'use client';

import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { selectUser } from '@/features/auth/store/authSlice';
import { useAppSelector } from '@/store/hooks';

interface RbacContextType {
  /** Resolved `"<DocType>:<action>"` permissions from `/auth/me`, or `undefined` when not provided. */
  permissions: string[] | undefined;
  can: (permission: string) => boolean;
  canAny: (permissionList: readonly string[]) => boolean;
  canAll: (permissionList: readonly string[]) => boolean;
}

const RbacContext = createContext<RbacContextType | null>(null);

export function RbacProvider({ children }: { children: ReactNode }) {
  const user = useAppSelector(selectUser);
  const permissions = user?.permissions;

  const permissionSet = useMemo(() => new Set(permissions ?? []), [permissions]);

  const can = useCallback((permission: string) => permissionSet.has(permission), [permissionSet]);

  const canAny = useCallback(
    (permissionList: readonly string[]) => permissionList.some((p) => permissionSet.has(p)),
    [permissionSet],
  );

  const canAll = useCallback(
    (permissionList: readonly string[]) => permissionList.every((p) => permissionSet.has(p)),
    [permissionSet],
  );

  const value = useMemo<RbacContextType>(
    () => ({ permissions, can, canAny, canAll }),
    [permissions, can, canAny, canAll],
  );

  return <RbacContext.Provider value={value}>{children}</RbacContext.Provider>;
}

export function useRbac(): RbacContextType {
  const context = useContext(RbacContext);
  if (!context) {
    throw new Error('useRbac must be used inside <RbacProvider>');
  }
  return context;
}
