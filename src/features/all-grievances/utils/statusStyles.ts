/**
 * Badge colours for a grievance status. Lifecycle statuses are configured
 * backend-side, so the lookup forgives spelling (case, `_`/`-`) and maps
 * known aliases onto one colour; anything new falls back to neutral.
 */
const STATUS_BADGE: Record<string, string> = {
  submitted: 'bg-info-wash text-icon-cyan border border-icon-cyan/25',
  escalated: 'bg-orange-50 text-icon-orange border border-icon-orange/25',
  assigned: 'bg-indigo-50 text-icon-violet border border-icon-violet/25',
  'in progress': 'bg-green-50 text-brand-green-dark border border-brand-green-dark/25',
  'under investigation': 'bg-green-50 text-brand-green-dark border border-brand-green-dark/25',
  'under review': 'bg-violet-50 text-icon-violet border border-icon-violet/25',
  'require more info': 'bg-pink-50 text-icon-red border border-icon-red/25',
  resolved: 'bg-teal-50 text-icon-cyan border border-icon-cyan/25',
  closed: 'bg-gray-100 text-icon-slate border border-icon-slate/25',
  rejected: 'bg-red-50 text-icon-red border border-icon-red/25',
  duplicate: 'bg-slate-100 text-icon-slate border border-icon-slate/25',
};

const STATUS_ALIASES: Record<string, string> = {
  'more info needed': 'require more info',
  duplicates: 'duplicate',
};

const NEUTRAL_BADGE = 'bg-gray-100 text-icon-slate border border-icon-slate/25';

/** Case, spacing and `_`/`-` forgiven, so a status is looked up the same way wherever it is classified. */
export function normalizeStatus(status: string): string {
  return status.trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
}

export function statusBadgeClass(status: string | null | undefined): string {
  if (!status) return NEUTRAL_BADGE;
  const key = normalizeStatus(status);
  return STATUS_BADGE[key] ?? STATUS_BADGE[STATUS_ALIASES[key] ?? ''] ?? NEUTRAL_BADGE;
}

/** Whether the status is the one that asks the submitter for more information (the only state they act on). */
export function isMoreInfoStatus(status: string | null | undefined): boolean {
  if (!status) return false;
  const key = normalizeStatus(status);
  return (STATUS_ALIASES[key] ?? key) === "require more info";
}
