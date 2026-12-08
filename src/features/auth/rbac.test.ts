import { describe, expect, it } from 'vitest';
import { ORGANISATION_KINDS } from '@/lib/organisationKind';
import {
  canAccessRoute,
  canManageNotifications,
  canViewAllGrievances,
  homeRouteForRoles,
  homeRouteForUser,
  hidesSubmittedQueue,
  isAdmin,
  isOfficerOrAdmin,
  isProtectedRoute,
  isSubmitterOnly,
  isPublicRoute,
  isPublicRouteAllowedWhenAuthenticated,
  ROLES,
} from './rbac';

const ALL_ROLES = Object.values(ROLES);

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

describe('canAccessRoute — deny-by-default', () => {
  it('denies a route that is in neither ROUTE_ROLES nor the unrestricted list, for every role', () => {
    for (const role of [...ALL_ROLES, 'Some Future Role']) {
      expect(canAccessRoute('/some-future-page-nobody-added-yet', [role])).toBe(false);
    }
  });

  it('always allows /no-access, regardless of role', () => {
    expect(canAccessRoute('/no-access', [])).toBe(true);
    expect(canAccessRoute('/no-access', ['Anything At All'])).toBe(true);
    for (const role of ALL_ROLES) expect(canAccessRoute('/no-access', [role])).toBe(true);
  });
});

describe('canAccessRoute — per-role gates', () => {
  it('/submit-grievance is Submitter/Assisted Submitter only', () => {
    expect(canAccessRoute('/submit-grievance', [ROLES.SUBMITTER])).toBe(true);
    expect(canAccessRoute('/submit-grievance', [ROLES.ASSISTED_SUBMITTER])).toBe(true);
    expect(canAccessRoute('/submit-grievance', [ROLES.OFFICER])).toBe(false);
    expect(canAccessRoute('/submit-grievance', [ROLES.ADMIN])).toBe(false);
  });

  it('/dashboard is Officer/Admin only — Review Officer is not granted dashboard charts (PR #47)', () => {
    expect(canAccessRoute('/dashboard', [ROLES.OFFICER])).toBe(true);
    expect(canAccessRoute('/dashboard', [ROLES.ADMIN])).toBe(true);
    expect(canAccessRoute('/dashboard', [ROLES.SUBMITTER])).toBe(false);
    expect(canAccessRoute('/dashboard', [ROLES.REVIEW_OFFICER])).toBe(false);
  });

  it('/user-management and /administration admit Admin and Review Officer (read-only) but not Officer/Submitter', () => {
    for (const path of ['/user-management', '/administration']) {
      expect(canAccessRoute(path, [ROLES.ADMIN])).toBe(true);
      expect(canAccessRoute(path, [ROLES.REVIEW_OFFICER])).toBe(true);
      expect(canAccessRoute(path, [ROLES.OFFICER])).toBe(false);
      expect(canAccessRoute(path, [ROLES.SUBMITTER])).toBe(false);
    }
  });

  it('/all-grievances and /grievances are open to every role', () => {
    for (const path of ['/all-grievances', '/grievances']) {
      for (const role of ALL_ROLES) expect(canAccessRoute(path, [role])).toBe(true);
    }
  });

  it('matches a sub-path (e.g. /dashboard/data) under its parent route entry', () => {
    expect(canAccessRoute('/dashboard/data', [ROLES.ADMIN])).toBe(true);
    expect(canAccessRoute('/dashboard/data', [ROLES.SUBMITTER])).toBe(false);
  });

  it('an empty roles array is treated as Submitter-equivalent', () => {
    expect(canAccessRoute('/submit-grievance', [])).toBe(true);
    expect(canAccessRoute('/dashboard', [])).toBe(false);
  });

  it('an unrecognized non-empty role is denied everywhere except the unrestricted list', () => {
    expect(canAccessRoute('/submit-grievance', ['Made Up Role'])).toBe(false);
    expect(canAccessRoute('/dashboard', ['Made Up Role'])).toBe(false);
    expect(canAccessRoute('/all-grievances', ['Made Up Role'])).toBe(false);
  });
});

describe('homeRouteForRoles', () => {
  it('routes each known role to its documented home', () => {
    expect(homeRouteForRoles([ROLES.SUBMITTER])).toBe('/submit-grievance');
    expect(homeRouteForRoles([ROLES.ASSISTED_SUBMITTER])).toBe('/submit-grievance');
    expect(homeRouteForRoles([ROLES.OFFICER])).toBe('/all-grievances');
    expect(homeRouteForRoles([ROLES.ADMIN])).toBe('/dashboard');
    expect(homeRouteForRoles([ROLES.REVIEW_OFFICER])).toBe('/all-grievances');
  });

  it('picks the highest-privilege role home route for a multi-role user', () => {
    expect(homeRouteForRoles([ROLES.SUBMITTER, ROLES.ADMIN])).toBe('/dashboard');
    expect(homeRouteForRoles([ROLES.SUBMITTER, ROLES.OFFICER])).toBe('/all-grievances');
  });

  it('treats an empty roles array as Submitter', () => {
    expect(homeRouteForRoles([])).toBe('/submit-grievance');
  });

  it('falls back to /no-access for a role that matches nothing known', () => {
    expect(homeRouteForRoles(['Some Future Role'])).toBe('/no-access');
  });

  /**
   * The load-bearing invariant: whatever home route a role lands on must
   * itself be reachable by that same role, or proxy.ts bounces it forever
   * (that's exactly the bug this suite would have caught before it shipped —
   * /dashboard became Officer/Admin-only in the same PR that left
   * DEFAULT_HOME_ROUTE pointed at it).
   */
  it('every known role\'s home route is one that role can actually access', () => {
    for (const role of ALL_ROLES) {
      const home = homeRouteForRoles([role]);
      expect(canAccessRoute(home, [role])).toBe(true);
    }
  });

  it('the fallback home route for an unrecognized role is itself reachable by that role', () => {
    const unrecognizedRoles = ['Some Future Role'];
    const home = homeRouteForRoles(unrecognizedRoles);
    expect(canAccessRoute(home, unrecognizedRoles)).toBe(true);
  });
});

describe('homeRouteForUser', () => {
  it('sends an NGO or FPO representative (Submitter role) to their own onboarding screen', () => {
    expect(homeRouteForUser([ROLES.SUBMITTER], 'ngo')).toBe('/ngo');
    expect(homeRouteForUser([ROLES.SUBMITTER], 'fpo')).toBe('/fpo');
    // A self-registered account has no role at all yet, which counts as Submitter.
    expect(homeRouteForUser([], 'ngo')).toBe('/ngo');
  });

  it('sends a representative whose organisation is already registered to Submit Grievance', () => {
    expect(homeRouteForUser([ROLES.SUBMITTER], 'ngo', true)).toBe('/submit-grievance');
    expect(homeRouteForUser([ROLES.SUBMITTER], 'fpo', true)).toBe('/submit-grievance');
  });

  it('leaves everyone else on the home route of their role', () => {
    expect(homeRouteForUser([ROLES.SUBMITTER], null)).toBe('/submit-grievance');
    expect(homeRouteForUser([ROLES.OFFICER], null)).toBe('/all-grievances');
    expect(homeRouteForUser([ROLES.ADMIN], null)).toBe('/dashboard');
  });

  it('never takes a staff role to an organisation screen, whatever its profile type says', () => {
    expect(homeRouteForUser([ROLES.ADMIN], 'ngo')).toBe('/dashboard');
    expect(homeRouteForUser([ROLES.SUBMITTER, ROLES.OFFICER], 'fpo')).toBe('/all-grievances');
    expect(homeRouteForUser([ROLES.REVIEW_OFFICER], 'ngo')).toBe('/all-grievances');
  });

  it('lands an organisation on a route its Submitter role can open — or proxy.ts would bounce it', () => {
    for (const kind of ORGANISATION_KINDS) {
      expect(canAccessRoute(homeRouteForUser([ROLES.SUBMITTER], kind), [ROLES.SUBMITTER])).toBe(true);
    }
  });

  it('keeps the organisation screens closed to staff roles', () => {
    for (const path of ['/ngo', '/fpo']) {
      for (const role of [ROLES.OFFICER, ROLES.ADMIN, ROLES.REVIEW_OFFICER]) {
        expect(canAccessRoute(path, [role])).toBe(false);
      }
    }
  });
});

describe('isOfficerOrAdmin', () => {
  it('is true for Officer and Admin, false for Submitter, Review Officer, and empty/unknown roles', () => {
    expect(isOfficerOrAdmin([ROLES.OFFICER])).toBe(true);
    expect(isOfficerOrAdmin([ROLES.ADMIN])).toBe(true);
    expect(isOfficerOrAdmin([ROLES.SUBMITTER])).toBe(false);
    expect(isOfficerOrAdmin([ROLES.REVIEW_OFFICER])).toBe(false);
    expect(isOfficerOrAdmin([])).toBe(false);
    expect(isOfficerOrAdmin(['Some Future Role'])).toBe(false);
  });
});

describe('hidesSubmittedQueue', () => {
  it('hides the Submitted card from every staff role', () => {
    expect(hidesSubmittedQueue([ROLES.OFFICER])).toBe(true);
    expect(hidesSubmittedQueue([ROLES.ADMIN])).toBe(true);
    expect(hidesSubmittedQueue([ROLES.REVIEW_OFFICER])).toBe(true);
    expect(hidesSubmittedQueue([ROLES.OFFICER, ROLES.SUBMITTER])).toBe(true);
  });

  it('keeps it for a submitter, whose own filed cases it counts', () => {
    expect(hidesSubmittedQueue([ROLES.SUBMITTER])).toBe(false);
    expect(hidesSubmittedQueue([ROLES.ASSISTED_SUBMITTER])).toBe(false);
  });

  it('keeps it for a role it does not know, and for no roles at all', () => {
    expect(hidesSubmittedQueue(['Some Other Role'])).toBe(false);
    expect(hidesSubmittedQueue([])).toBe(false);
  });
});

describe('isAdmin', () => {
  it('is true for Admin only, not for Officer, Review Officer, Submitter, or empty/unknown roles', () => {
    expect(isAdmin([ROLES.ADMIN])).toBe(true);
    expect(isAdmin([ROLES.SUBMITTER, ROLES.ADMIN])).toBe(true);
    expect(isAdmin([ROLES.OFFICER])).toBe(false);
    expect(isAdmin([ROLES.REVIEW_OFFICER])).toBe(false);
    expect(isAdmin([ROLES.SUBMITTER])).toBe(false);
    expect(isAdmin([])).toBe(false);
    expect(isAdmin(['Some Future Role'])).toBe(false);
  });
});

describe('canViewAllGrievances', () => {
  it('is true for Officer, Admin, and Review Officer — the three roles PR #47 lets read every case', () => {
    expect(canViewAllGrievances([ROLES.OFFICER])).toBe(true);
    expect(canViewAllGrievances([ROLES.ADMIN])).toBe(true);
    expect(canViewAllGrievances([ROLES.REVIEW_OFFICER])).toBe(true);
  });

  it('is false for Submitter and empty/unknown roles, same as isOfficerOrAdmin', () => {
    expect(canViewAllGrievances([ROLES.SUBMITTER])).toBe(false);
    expect(canViewAllGrievances([])).toBe(false);
    expect(canViewAllGrievances(['Some Future Role'])).toBe(false);
  });

  it('differs from isOfficerOrAdmin exactly on Review Officer — the whole reason it exists', () => {
    expect(canViewAllGrievances([ROLES.REVIEW_OFFICER])).not.toBe(isOfficerOrAdmin([ROLES.REVIEW_OFFICER]));
  });
});

describe('canExportCase', () => {
  it('allows every role but the Review Officer', async () => {
    const { canExportCase, ROLES } = await import('./rbac');
    expect(canExportCase([ROLES.OFFICER])).toBe(true);
    expect(canExportCase([ROLES.SUBMITTER])).toBe(true);
    expect(canExportCase([])).toBe(true);
    expect(canExportCase([ROLES.REVIEW_OFFICER])).toBe(false);
    expect(canExportCase([ROLES.REVIEW_OFFICER, ROLES.OFFICER])).toBe(true);
  });
});

describe('canExportCase with an unrecognised role', () => {
  it('shows no button for a role that does not hold the permission', async () => {
    const { canExportCase } = await import('./rbac');
    expect(canExportCase(['Some Future Auditor'])).toBe(false);
  });
});

describe('permission-based checks', () => {
  const submitter = ['Grievance:read', 'Grievance:write', 'Grievance:create', 'Grievance:export'];
  const officer = [
    'Grievance:read',
    'Grievance:write',
    'Grievance:report',
    'Grievance RBAC Assignment:read',
    'Grievance SLA Rule:read',
  ];
  const reviewer = [
    'Grievance:read',
    'Grievance RBAC Assignment:read',
    'Grievance RBAC Assignment:report',
    'Grievance SLA Rule:report',
  ];
  const admin = [
    ...officer,
    'Grievance:create',
    'Grievance RBAC Assignment:report',
    'Grievance SLA Rule:report',
    'Grievance SLA Rule:write',
    'Notification:write',
  ];

  it('keeps staff routes closed to a submitter even though it holds Grievance:write', () => {
    expect(canAccessRoute('/dashboard', [], submitter)).toBe(false);
    expect(canAccessRoute('/user-management', [], submitter)).toBe(false);
    expect(canAccessRoute('/submit-grievance', [], submitter)).toBe(true);
  });

  it('tells staff from submitters when choosing the view', () => {
    expect(canViewAllGrievances([], submitter)).toBe(false);
    expect(isOfficerOrAdmin([], submitter)).toBe(false);
    expect(isSubmitterOnly([], submitter)).toBe(true);
    expect(canViewAllGrievances([], officer)).toBe(true);
    expect(isOfficerOrAdmin([], officer)).toBe(true);
    expect(isSubmitterOnly([], admin)).toBe(false);
  });

  it('lets a reviewer read every case but not act on one', () => {
    expect(canViewAllGrievances([], reviewer)).toBe(true);
    expect(isOfficerOrAdmin([], reviewer)).toBe(false);
  });

  it('lands each holder on their own home route', () => {
    expect(homeRouteForRoles([], submitter)).toBe('/submit-grievance');
    expect(homeRouteForRoles([], officer)).toBe('/all-grievances');
    expect(homeRouteForRoles([], admin)).toBe('/dashboard');
    expect(homeRouteForRoles([], [])).toBe('/no-access');
  });

  it('gates notification management on Notification:write', () => {
    expect(canManageNotifications([], admin)).toBe(true);
    expect(canManageNotifications([], officer)).toBe(false);
  });
});
