/**
 * Types for the officer management and statistics APIs.
 *
 * Mirrors `oan_grievance_service/api/v1/officer.py` and `officer_statistics.py`
 * (merged into `develop`), plus `oan_auth_service`'s temporary-password endpoints
 * — see `docs/officer-management-api.md` in `oan_grievance_service` for the full
 * frontend integration guide. An officer is a User placed on category desks via
 * Grievance RBAC Assignment Officer rows; there is no separate "officer" doctype.
 * `name` is the user id (the officer's email).
 */

/**
 * What the officer list is queried by: a role level code (`nodal_officer`, `zonal_head`, ...) from
 * `GET /api/v1/role-levels`. Tier tokens (L1, L2, ...) count rungs, so one inserted in the ladder (the Zone
 * rung made the department head L4) would silently point a tab at another level.
 */
export type OfficerLevel = string;

/** `GET /api/v1/role-levels` row: one rung of the escalation ladder. */
export interface RoleLevel {
  level_code: string;
  level_name: string;
  /** Rank: lower is more junior. */
  level_order: number;
  is_active: boolean;
}

export interface RoleLevelListData {
  role_levels: RoleLevel[];
}
export type OfficerBackendStatus = 'Active' | 'On Leave' | 'Inactive';
/**
 * `Officer` covers L1/L2/L3 (level distinguishes them); `Reviewer` is a separate, desk-scoped
 * read-only account with no level of its own — see `oan_grievance_service/api/v1/officer.py`'s
 * own module doc comment (STG-443). There is no literal "Admin" role on the wire: the
 * Administration tab's "Admin" tab is `role: 'Officer', level: 'department_head'`, not a distinct role.
 */
export type OfficerRole = 'Officer' | 'Reviewer';

export interface OfficerAssignment {
  assignment: string;
  service_category: string | null;
  department: string | null;
  /** A tier token (L1, L2, ...) that counts rungs, so it moves when a rung is inserted: never compare it. */
  level: string | null;
  region: string | null;
  active: boolean;
  on_leave: boolean;
}

/** `GET /api/v1/officers` / `GET /api/v1/officers/<officer>` row. */
export interface OfficerRecord {
  name: string;
  full_name: string;
  role: OfficerRole;
  designation: string | null;
  /** Null for a Reviewer — only an Officer has a level. A tier token, see `OfficerAssignment.level`. */
  level: string | null;
  /** Null only in principle (the backend requires it on create for both roles today). */
  department: string | null;
  email: string;
  phone: string | null;
  /** True while the officer still holds an admin-issued temporary password and hasn't replaced it yet. */
  must_change_password: boolean;
  region: string | null;
  region_name: string | null;
  status: OfficerBackendStatus;
  service_categories: string[];
  reports_to: string | null;
  reports_to_name: string | null;
  assignments: OfficerAssignment[];
}

/** `GET /api/v1/officers/statistics` row. Computed live from Grievance data, never stored. */
export interface OfficerStatisticsRecord {
  user: string;
  full_name: string | null;
  level: string;
  role_level: string;
  assigned: number;
  active_assigned?: number;
  resolved: number;
  avg_resolution_hours: number | null;
  resolution_rate: number;
}

export interface OfficerListPagination {
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

/** A login that holds the officer role but sits on no desk yet — who `POST /officers` can place. */
export interface OfficerCandidate {
  name: string;
  full_name: string;
  email: string;
  phone?: string | null;
  /** Signs in through an identity provider, which owns their roles. */
  delegated: boolean;
}

export interface OfficerCandidateData {
  candidates: OfficerCandidate[];
}

/** A Keycloak account, from `GET /api/v1/officers/directory`. */
export interface DirectoryUser {
  keycloak_id: string;
  username: string;
  full_name: string;
  email: string;
  phone: string;
  officer_role: OfficerRole | null;
}

export interface DirectoryData {
  users: DirectoryUser[];
}

/** One entry of the Find user list: a Keycloak account, a Grievance account, or both. */
export interface OfficerPick extends OfficerCandidate {
  source: 'keycloak' | 'grievance';
  /** Set when Keycloak knows the person: what the Staff registry prefill is asked for. */
  keycloakId?: string;
  /** Sent on create, so the service makes the login and gives the role in Keycloak. */
  createFromKeycloak?: boolean;
  officerRole?: OfficerRole | null;
}

export interface RegistryPrefill {
  full_name: string;
  phone: string;
  designation: string | null;
  department: string | null;
  /** By area level (`Kebele`, `Woreda`, ...). */
  areas: Record<string, { id: string; name: string; path_code: string }>;
  reports_to: string | null;
  /** Registry values the service could not match to anything here, by field. */
  unmatched: Record<string, string>;
}

export interface DirectoryPrefillData {
  user: DirectoryUser;
  registry_status: 'found' | 'not_found' | 'unavailable';
  prefill: RegistryPrefill | null;
}

export interface OfficerListData {
  officers: OfficerRecord[];
  pagination: OfficerListPagination;
}

export interface OfficerStatisticsListData {
  officers: OfficerStatisticsRecord[];
  pagination: OfficerListPagination;
}

export interface OfficerData {
  officer: OfficerRecord;
  /**
   * The envelope's success message, merged in by `fetchApi` (see its own comment — it isn't
   * nested under `data` on the wire).
   */
  message?: string;
}

export interface ListOfficersParams {
  /** Defaults to `'Officer'` server-side. Omit `level` entirely when this is `'Reviewer'` — a Reviewer has no level, and sending one is refused (400). */
  role?: OfficerRole;
  level?: OfficerLevel;
  department?: string;
  status?: OfficerBackendStatus;
  service_category?: string;
  region?: string;
  q?: string;
  page?: number;
  page_size?: number;
}

export interface ListOfficerStatisticsParams {
  /** Tier token (L1, L2, L3, L4, ...) or active role level code. */
  level?: string;
  department?: string;
  page?: number;
  page_size?: number;
}

/** `GET /api/v1/officers/status-counts` params — the list's own filters, without `status`. */
export interface ListOfficerStatusCountsParams {
  role?: OfficerRole;
  level?: OfficerLevel;
  department?: string;
  service_category?: string;
  region?: string;
  q?: string;
}

/** `GET /api/v1/officers/status-counts` response body — `data` itself, not nested under a key. */
export interface OfficerStatusCounts {
  active: number;
  on_leave: number;
  inactive: number;
  total: number;
}

export interface CreateOfficerPayload {
  /** The Keycloak account picked, when it is where the person comes from. */
  keycloak_id?: string;
  /** Defaults to `'Officer'` server-side. */
  role?: OfficerRole;
  full_name: string;
  email: string;
  department?: string | null;
  service_categories: string[];
  /** Optional when `role` is `'Officer'`; rejected (400) for a Reviewer. */
  designation?: string | null;
  /** Required when `role` is `'Officer'`; rejected (400) for a Reviewer. */
  level?: OfficerLevel | null;
  phone?: string | null;
  region?: string | null;
  /** A Reviewer is Active or Inactive only — 'On Leave' is refused (400). */
  status?: OfficerBackendStatus;
  /** An L1's L2 supervisor. Rejected (400) for anything but role `'Officer'`, level `'L1'`. */
  reports_to?: string | null;
}

/** `POST /api/v1/officers/:officer/password-resets` body. */
export interface ResetTemporaryPasswordPayload {
  temporary_password: string;
}

/** Partial update. Only the fields present are sent — the backend treats omitted fields as unchanged. `email` and `role` are fixed once created. */
export interface UpdateOfficerPayload {
  level?: OfficerLevel;
  full_name?: string;
  designation?: string | null;
  department?: string | null;
  phone?: string | null;
  region?: string | null;
  status?: OfficerBackendStatus;
  service_categories?: string[];
  reports_to?: string | null;
}

/**
 * `GET /api/v1/category-assignments` row — a Grievance RBAC Assignment "desk" that routes
 * one service category to one department. Creating an officer on a category/department
 * combo with no active desk here is refused server-side ("no category assignment found"),
 * so the Add/Edit forms use this to only offer categories that are actually wired for the
 * chosen department, instead of surfacing that failure after the fact.
 */
export interface CategoryAssignmentRecord {
  name: string;
  service_category: string;
  department: string;
  active: boolean;
}

export interface CategoryAssignmentListData {
  assignments: CategoryAssignmentRecord[];
  pagination: OfficerListPagination;
}

export interface ListCategoryAssignmentsParams {
  department?: string;
  service_category?: string;
  active?: boolean;
  page?: number;
  page_size?: number;
}


export interface PositionRecord {
  position_id: string;
  position_title: string;
  designation?: string | null;
  role_level?: string | null;
  reports_to_position?: string | null;
  active: boolean;
  holders: number;
}

export interface PositionListData {
  positions: PositionRecord[];
  total: number;
}
