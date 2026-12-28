import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from "next-intl";
import { useText } from '@/i18n/useText';

interface OfficerToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  addButtonLabel: string;
  onAddClick: () => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
  /** False hides the Add button entirely — for a read-only role (Review Officer) the backend refuses anyway. */
  canManage?: boolean;
}

export function OfficerToolbar({
  searchQuery,
  onSearchChange,
  addButtonLabel,
  onAddClick,
  onOpenFilters,
  activeFilterCount,
  canManage = true,
}: OfficerToolbarProps) {
  const tx = useText();
  const tUi = useTranslations();
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      <div className="relative flex-1">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={tUi("userManagement.list.searchOfficers")}
          aria-label={tUi("userManagement.list.searchOfficers2")}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green text-gray-700 placeholder:text-subtle transition-colors"
        />
      </div>

      <button
        type="button"
        onClick={onOpenFilters}
        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${activeFilterCount > 0
          ? 'border-brand-green text-brand-green bg-brand-green/5'
          : 'border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
      >
        <SlidersHorizontal size={16} />
        {tUi("grievanceList.advancedFilters")}
        {activeFilterCount > 0 && (
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand-green text-white text-[10px] font-bold">
            {activeFilterCount}
          </span>
        )}
      </button>

      {canManage && (
        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white rounded-lg text-sm font-bold transition-colors"
        >
          <Plus size={18} />
          {tx(addButtonLabel)}
        </button>
      )}
    </div>
  );
}
