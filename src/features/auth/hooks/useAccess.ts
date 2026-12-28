import { allows, type Access } from '@/features/auth/permissions';
import { selectUser } from '@/features/auth/store/authSlice';
import { useAppSelector } from '@/store/hooks';

/** Whether the signed-in user's view and permissions include `access`. */
export function useAccess(access: Access): boolean {
  return allows(useAppSelector(selectUser), access);
}
