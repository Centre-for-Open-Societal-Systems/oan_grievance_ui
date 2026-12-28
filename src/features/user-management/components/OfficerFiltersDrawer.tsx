import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useModalA11y } from '@/components/ui/useModalA11y';
import { AnimatedSelect, type SelectOption } from './AnimatedSelect';
import { OFFICER_STATUS_OPTIONS, type OfficerStatus } from '../data/officers';
import { useTranslations } from "next-intl";

export interface OfficerFilters {
  category: string;
  region: string;
  status: string;
}

export const NO_OFFICER_FILTERS: OfficerFilters = { category: '', region: '', status: '' };

/** How many of the filters hold a value. */
export function countOfficerFilters(filters: OfficerFilters): number {
  return [filters.category, filters.region, filters.status].filter(Boolean).length;
}

interface OfficerFiltersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  /** The filters the list is showing now; the drawer starts from these each time it opens. */
  applied: OfficerFilters;
  /** Apply Filters: the list changes only here, never on a single pick. */
  onApply: (filters: OfficerFilters) => void;
  /** Reset Filters: clears what is picked and what the list is filtered by. */
  onReset: () => void;
  availableCategories: string[];
  /**
   * `{ value, label }` — region is the one filter where the backend's stored value (an area
   * id) and its display label genuinely differ, unlike category/status where they're the
   * same string.
   */
  availableRegions: Array<string | SelectOption>;
  /** A Reviewer has no 'On Leave' status (the backend refuses it, 400) — defaults to all three. */
  statusOptions?: OfficerStatus[];
}

/**
 * Picks are a draft until Apply Filters: closing the drawer (X, the backdrop, Escape) drops them and
 * the list keeps its current filters.
 */
export function OfficerFiltersDrawer({
  isOpen,
  onClose,
  applied,
  onApply,
  onReset,
  availableCategories,
  availableRegions,
  statusOptions = OFFICER_STATUS_OPTIONS,
}: OfficerFiltersDrawerProps) {
  const tUi = useTranslations();
  const dialogRef = useModalA11y<HTMLDivElement>(isOpen, onClose);
  const [draft, setDraft] = useState<OfficerFilters>(applied);
  const [wasOpen, setWasOpen] = useState(isOpen);
  // Each opening starts from what the list shows, not from picks that were closed without applying.
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setDraft(applied);
  }

  const pick = (key: keyof OfficerFilters) => (value: string) => setDraft((prev) => ({ ...prev, [key]: value }));
  const draftCount = countOfficerFilters(draft);

  return (
    <>
      <div
        className={`fixed inset-0 bg-gray-900/20 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="officer-filters-title"
        inert={!isOpen}
        className={`fixed inset-y-0 right-0 w-95 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 text-ink">
            <div className="p-1.5 bg-brand-green/10 text-brand-green rounded-md">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <h3 id="officer-filters-title" className="font-bold text-base">{tUi("grievanceList.advancedFilters")}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors" aria-label={tUi("userManagement.list.closeFilters")}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="officer-filter-category" className="text-sm font-semibold text-gray-700">{tUi("reviewPopups.category")}</label>
            <AnimatedSelect
              id="officer-filter-category"
              options={availableCategories}
              value={draft.category}
              onChange={pick('category')}
              placeholder={tUi("caseDetailPanel.selectCategory")}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="officer-filter-region" className="text-sm font-semibold text-gray-700">{tUi("dashboard.overview.levels.regions")}</label>
            <AnimatedSelect
              id="officer-filter-region"
              options={availableRegions}
              value={draft.region}
              onChange={pick('region')}
              placeholder={tUi("userManagement.list.selectRegions")}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="officer-filter-status" className="text-sm font-semibold text-gray-700">{tUi("organisation.status.details.status")}</label>
            <AnimatedSelect
              id="officer-filter-status"
              options={statusOptions}
              value={draft.status}
              onChange={pick('status')}
              placeholder={tUi("userManagement.add.statusPlaceholder")}
            />
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setDraft(NO_OFFICER_FILTERS);
              onReset();
            }}
            className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
          >
            {tUi("grievanceList.filters.reset")}
          </button>
          <button
            type="button"
            onClick={() => onApply(draft)}
            className="flex-1 px-4 py-3 bg-brand-green text-white rounded-lg text-sm font-bold hover:bg-brand-green-hover transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            {tUi("grievanceList.filters.apply")}
            {draftCount > 0 && (
              <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">{draftCount}</span>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
