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
    'bg-gold-wash text-ink border border-icon-gold/40',
    'bg-tag-purple-wash text-icon-violet border border-icon-violet/25',
    'bg-info-wash text-icon-cyan border border-icon-cyan/25',
    'bg-tag-blue-wash text-link border border-tag-blue-line',
];
