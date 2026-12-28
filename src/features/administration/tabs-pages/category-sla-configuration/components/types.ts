export interface SlaCategory {
    id: string;
    category: string; // e.g. "Inputs", "Markets", "Credit"
    categoryColor: string; // e.g. "bg-brand-tint text-brand-green-dark"
    /** The category's base SLA rule days; null when it has none. */
    slaDays: number | null;
}

/** Chip colours, handed out to categories in list order. */
export const CATEGORY_COLORS = [
    'bg-brand-border-soft text-brand-green-dark border border-brand-green-dark/25',
    'bg-amber text-ink border border-amber',
    'bg-tag-purple-wash text-icon-violet border border-icon-violet/25',
    'bg-tag-yellow-wash text-tag-purple-ink border border-amber',
    'bg-tag-blue-wash text-link border border-tag-blue-line',
];
