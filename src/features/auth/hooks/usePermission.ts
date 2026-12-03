'use client';

import { selectUser } from '@/features/auth/store/authSlice';
import { useAppSelector } from '@/store/hooks';

/** Whether the signed-in user holds a resolved `"<DocType>:<action>"` permission; false until `/auth/me` loads. */
export function usePermission(permission: string): boolean {
  const user = useAppSelector(selectUser);
  return user?.permissions?.includes(permission) ?? false;
}
