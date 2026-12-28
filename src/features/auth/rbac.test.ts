import { describe, expect, it } from 'vitest';
import {
  isProtectedRoute,
  isPublicRoute,
  isPublicRouteAllowedWhenAuthenticated,
} from './rbac';

describe('isPublicRoute / isProtectedRoute', () => {
  it('treats /login, /register and /reset-password (and their sub-paths) as public', () => {
    expect(isPublicRoute('/login')).toBe(true);
    expect(isPublicRoute('/login/whatever')).toBe(true);
    expect(isPublicRoute('/register')).toBe(true);
    expect(isPublicRoute('/reset-password')).toBe(true);
  });

  it('does not treat a route that merely starts with the same characters as public', () => {
    expect(isPublicRoute('/login-history')).toBe(false);
  });

  it('treats a case link (/g/<ticket>) as public, and open to a signed-in visitor too', () => {
    expect(isPublicRoute('/g/3001002A0')).toBe(true);
    expect(isPublicRouteAllowedWhenAuthenticated('/g/3001002A0')).toBe(true);
    // Only the /g segment: the grievance screens stay protected.
    expect(isPublicRoute('/grievances')).toBe(false);
    expect(isPublicRoute('/g-anything')).toBe(false);
  });

  it('is the exact inverse of isProtectedRoute', () => {
    for (const path of ['/login', '/register', '/dashboard', '/submit-grievance', '/']) {
      expect(isProtectedRoute(path)).toBe(!isPublicRoute(path));
    }
  });
});
