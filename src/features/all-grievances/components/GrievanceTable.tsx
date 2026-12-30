import React from 'react';
import { useTranslations } from 'next-intl';
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Pencil,
  Eye,
  ArrowUpCircle,
  SlidersHorizontal,
  FileQuestion,
  Loader2,
  AlertCircle,
  Clock,
  X,
  Copy,
  Flame,
  ScanSearch,
  ShieldAlert,
} from 'lucide-react';
import type { Grievance } from '../types';
import type { FilterOption } from './FilterDropdown';
import { statusBadgeClass } from '../utils/statusStyles';
import { formatDate } from '../utils/mapGrievance';
import { getSlaReminder, slaBadgeClass, slaRowClass, type SlaReminder } from '../utils/slaReminder';
import { useText } from '@/i18n/useText';


function renderSubmittedAt(submittedAt?: string | null) {
  if (!submittedAt) {
    return <span className="text-subtle text-xs">—</span>;
  }
  const lastCommaIndex = submittedAt.lastIndexOf(',');
  if (lastCommaIndex !== -1) {
    const datePart = submittedAt.slice(0, lastCommaIndex).trim();
    const timePart = submittedAt.slice(lastCommaIndex + 1).trim();
    return (
      <div className="flex flex-col text-xs leading-tight">
        <span className="font-medium text-gray-700">{datePart}</span>
        {timePart ? <span className="text-subtle text-[11px] mt-0.5">{timePart}</span> : null}
      </div>
    );
  }
  return <span className="text-xs text-gray-600 leading-tight">{submittedAt}</span>;
}

export function GrievanceTable({
  searchTerm,
  setSearchTerm,
  currentPage,
  setCurrentPage,
  rowsPerPage,
  setRowsPerPage,
  totalItems,
  totalPages,
  grievances,
  isLoading,
  error,
  onRetry,
  onOpenAdvancedFilters,
  statusOptions,
  categoryOptions,
  selectedStatuses,
  setSelectedStatuses,
  selectedCategories,
  setSelectedCategories,
  onClearFilters,
  onViewGrievance,
}: {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  rowsPerPage: number;
  setRowsPerPage: (rows: number) => void;
  totalItems: number;
  totalPages: number;
  grievances: Grievance[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenAdvancedFilters: () => void;
  statusOptions: FilterOption[];
  categoryOptions: FilterOption[];
  selectedStatuses: string[];
  setSelectedStatuses: (values: string[]) => void;
  selectedCategories: string[];
  setSelectedCategories: (values: string[]) => void;
  onClearFilters: () => void;
  onViewGrievance: (grievance: Grievance) => void;
}) {
  const tx = useText();
  const t = useTranslations('grievanceList');
  const tRoot = useTranslations();
  const tDuplicates = useTranslations('duplicates');
  const reminderText = (reminder: SlaReminder) =>
    reminder.kind === 'dueToday'
      ? t('slaDueToday')
      : reminder.kind === 'dueSoon'
        ? t('slaDueSoon', { days: reminder.days })
        : t('slaOverdue', { days: reminder.days });
  const [openFilter, setOpenFilter] = React.useState<string | null>(null);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const rangeStart = totalItems === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1;
  const rangeEnd = Math.min(currentPage * rowsPerPage, totalItems);

  return (
    <div className="bg-white flex flex-col flex-1 shrink-0 lg:shrink lg:min-h-[32rem] overflow-hidden border border-line-soft shadow-card hover:-translate-y-1 hover:shadow-lg transition-all duration-300 rounded-xl">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:flex-wrap justify-between items-center p-4 border-b border-gray-200 gap-4">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-ink text-base">{t('recordsTitle')}</h2>
          <span className="text-xs text-icon-slate bg-gray-100 border border-icon-slate/25 px-2.5 py-1 rounded-full">
            {t('showingShort', { start: rangeStart, end: rangeEnd, total: totalItems })}
          </span>
          {isLoading && <Loader2 className="h-4 w-4 text-success animate-spin" />}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
          <div className="relative w-full min-w-0 lg:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-lg text-sm text-ink placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent transition-all"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <button
            onClick={onOpenAdvancedFilters}
            className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap transition-colors"
          >
            <SlidersHorizontal className="h-4 w-4 text-gray-500" />
            {t('advancedFilters')}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="@container overflow-x-auto flex-1 [scrollbar-color:var(--color-brand-green)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-brand-green [&::-webkit-scrollbar-thumb]:rounded-full">
        <table className="w-full text-sm text-left table-fixed min-w-[1200px] xl:min-w-[900px]">
          <colgroup>
            <col className="w-[12%]" />
            <col className="w-[24%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[11%]" />
            <col className="w-[11%]" />
          </colgroup>
          <thead className="text-xs sm:text-sm text-slate-500 bg-surface-alt border-b border-gray-200 font-semibold">
            <tr>
              <th className="px-3.5 py-3 whitespace-nowrap">{t('colTicket')}</th>
              <th className="px-3.5 py-3">{tRoot("duplicates.details")}</th>
              <th className="px-3.5 py-3">{t('colLocation')}</th>
              <th className="px-3.5 py-3 cursor-pointer hover:text-gray-700 relative">
                <div className="flex items-center gap-1 group" onClick={() => setOpenFilter(openFilter === 'category' ? null : 'category')}>
                  <span>{tRoot("reviewPopups.category")}</span>
                  <Filter className={`h-3.5 w-3.5 shrink-0 transition-colors duration-300 ${openFilter === 'category' ? 'text-success' : 'text-gray-400 group-hover:text-success'}`} />
                </div>
                <FilterPopup
                  options={categoryOptions}
                  selected={selectedCategories}
                  onChange={setSelectedCategories}
                  isOpen={openFilter === 'category'}
                  onClose={() => setOpenFilter(null)}
                />
              </th>
              <th className="px-3.5 py-3 cursor-pointer hover:text-gray-700 relative">
                <div className="flex items-center gap-1 group" onClick={() => setOpenFilter(openFilter === 'status' ? null : 'status')}>
                  <span>{tRoot("organisation.status.details.status")}</span>
                  <Filter className={`h-3.5 w-3.5 shrink-0 transition-colors duration-300 ${openFilter === 'status' ? 'text-success' : 'text-gray-400 group-hover:text-success'}`} />
                </div>
                <FilterPopup
                  options={statusOptions}
                  selected={selectedStatuses}
                  onChange={setSelectedStatuses}
                  isOpen={openFilter === 'status'}
                  onClose={() => setOpenFilter(null)}
                />
              </th>
              <th className="px-3.5 py-3">{tRoot("dashboard.overview.submitted")}</th>
              <th className="px-3.5 py-3 text-right">{t('colActions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {error ? (
              <tr>
                <td colSpan={7} className="px-6 py-24 text-center text-gray-500">
                  <div className="sticky left-6 flex w-[calc(100cqw-3rem)] flex-col items-center justify-center">
                    <div className="bg-red-50 p-5 rounded-full flex items-center justify-center text-danger-ink mb-6">
                      <AlertCircle className="h-10 w-10" />
                    </div>
                    <p className="text-lg font-semibold text-ink">{t('loadFailed')}</p>
                    <p className="text-sm text-gray-500 mt-2 max-w-md text-center leading-relaxed">{error}</p>
                    <button
                      onClick={onRetry}
                      className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-ink transition-all hover:shadow-sm"
                    >
                      {tRoot("organisation.areas.retry")}
                    </button>
                  </div>
                </td>
              </tr>
            ) : isLoading && grievances.length === 0 ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`skeleton-${i}`} className="animate-pulse">
                  {Array.from({ length: 7 }).map((__, cell) => (
                    <td key={cell} className="px-3.5 py-4">
                      <div className="h-3 bg-gray-100 rounded" />
                    </td>
                  ))}
                </tr>
              ))
            ) : grievances.length > 0 ? (
              grievances.map((grievance: Grievance) => {
                const reminder = getSlaReminder(grievance.slaDueAt, grievance.status);
                return (
                <tr key={grievance.id} className={`${slaRowClass(reminder)} transition-colors group`}>
                  <td className="px-3.5 py-4 font-semibold text-ink text-xs sm:text-sm">
                    <span className="truncate block font-mono sm:font-sans" title={grievance.ticketId}>
                      {grievance.ticketId}
                    </span>
                  </td>
                  <td className="px-3.5 py-4">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink text-sm line-clamp-2 leading-snug break-words" title={grievance.title}>
                        {grievance.title}
                      </span>
                      {grievance.type && (
                        <span className="text-muted text-xs line-clamp-1 break-words" title={grievance.type}>
                          {grievance.type}
                        </span>
                      )}
                      {grievance.escalated && (
                        <div className="flex items-center gap-1.5 text-ink text-xs mt-0.5 font-medium">
                          <ArrowUpCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{tRoot("dashboard.overview.kpi.escalated")}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-3.5 py-4 text-gray-700 font-medium text-xs sm:text-sm leading-snug">
                    <span className="line-clamp-2 break-words" title={grievance.location || undefined}>
                      {grievance.location || '—'}
                    </span>
                  </td>
                  <td className="px-3.5 py-4 text-gray-700 font-medium text-xs sm:text-sm leading-snug">
                    <span className="line-clamp-2 break-words" title={grievance.category || undefined}>
                      {grievance.category || '—'}
                    </span>
                  </td>
                  <td className="px-3.5 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold leading-tight ${statusBadgeClass(grievance.status)}`}>
                      {tx(grievance.status)}
                    </span>
                    {grievance.duplicateOf ? (
                      <span className="mt-1.5 flex w-fit items-center gap-1 rounded-xl border border-icon-slate/25 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold leading-tight text-icon-slate">
                        <Copy className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {tDuplicates('chipConfirmed', { ticket: grievance.duplicateOf })}
                      </span>
                    ) : grievance.possibleDuplicateOf ? (
                      <span className="mt-1.5 flex w-fit items-center gap-1 rounded-xl border border-amber bg-amber px-2 py-0.5 text-[11px] font-semibold leading-tight text-ink">
                        <ScanSearch className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {tDuplicates('chipPossible', { ticket: grievance.possibleDuplicateOf })}
                      </span>
                    ) : null}
                    {grievance.isSensitive && (
                      <span className="mt-1.5 flex w-fit items-center gap-1 rounded-xl border border-icon-red/25 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold leading-tight text-icon-red">
                        <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {t('sensitiveChip')}
                      </span>
                    )}
                    {grievance.isUrgent && (
                      <span className="mt-1.5 flex w-fit items-center gap-1 rounded-xl border border-amber bg-amber px-2 py-0.5 text-[11px] font-semibold leading-tight text-ink">
                        <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {t('urgentChip')}
                      </span>
                    )}
                    {grievance.autoCloseAt && (
                      <span className="mt-1.5 flex w-fit items-center gap-1 rounded-xl border border-icon-slate/25 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold leading-tight text-icon-slate">
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {t('closesOn', { date: formatDate(grievance.autoCloseAt) })}
                      </span>
                    )}
                    {reminder && (
                      <span
                        className={`mt-1.5 flex w-fit items-center gap-1 rounded-xl border px-2 py-0.5 text-[11px] font-semibold leading-tight ${slaBadgeClass(reminder)}`}
                      >
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {reminderText(reminder)}
                      </span>
                    )}
                  </td>
                  <td className="px-3.5 py-4">
                    {renderSubmittedAt(grievance.submittedAt)}
                  </td>
                  <td className="px-3.5 py-4 text-right">
                    <button
                      onClick={() => onViewGrievance(grievance)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-mint-wash border border-brand-green-dark/25 text-brand-green-dark hover:bg-mint-hover rounded-full text-xs font-semibold transition-colors opacity-90 group-hover:opacity-100"
                    >
                      {grievance.duplicateOf || grievance.canAct === false ? (
                        <>
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                          {t('actionView')}
                        </>
                      ) : grievance.possibleDuplicateOf ? (
                        <>
                          <ScanSearch className="h-3.5 w-3.5 shrink-0" />
                          {t('actionReview')}
                        </>
                      ) : (
                        <>
                          <Pencil className="h-3.5 w-3.5 shrink-0" />
                          {t('actionEdit')}
                        </>
                      )}
                    </button>
                  </td>
                </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-24 text-center text-gray-500">
                  <div className="sticky left-6 flex w-[calc(100cqw-3rem)] flex-col items-center justify-center">
                    <div className="relative mb-6 mt-4">
                      <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-75"></div>
                      <div className="relative bg-emerald-50 p-5 rounded-full flex items-center justify-center text-success">
                        <Search className="h-10 w-10 animate-pulse" />
                      </div>
                      <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow-sm border border-gray-100">
                        <FileQuestion className="h-5 w-5 text-gray-400 animate-bounce" />
                      </div>
                    </div>
                    <p className="text-lg font-semibold text-ink">{t('noRecords')}</p>
                    <p className="text-sm text-gray-500 mt-2 max-w-md text-center leading-relaxed">
                      {t('noRecordsBody')}
                    </p>
                    <button
                      onClick={() => { onClearFilters(); setOpenFilter(null); }}
                      className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-ink transition-all hover:shadow-sm"
                    >
                      <X className="h-4 w-4" />
                      {tRoot("analytics.filters.clear")}
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <div className="flex flex-col md:flex-row md:flex-wrap justify-between items-center p-4 border-t border-gray-200 gap-4 bg-gray-50/30">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span className="text-gray-500 font-medium whitespace-nowrap">{t('rowsPerPage')}</span>
              <div className="relative group">
                <select
                  className="appearance-none bg-white border border-gray-300 rounded-lg pl-3 pr-8 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-green-medium/20 focus:border-brand-green-medium hover:border-brand-green-medium transition-all duration-300 cursor-pointer shadow-sm group-hover:shadow text-gray-700 font-medium"
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 group-hover:text-brand-green-medium transition-colors duration-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>
            <span>
              {t.rich('showingLong', {
                start: rangeStart,
                end: rangeEnd,
                total: totalItems,
                b: (chunks) => <span className="font-semibold text-ink">{chunks}</span>,
              })}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <PaginationButton
              icon={<ChevronsLeft className="h-4 w-4" />}
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
            />
            <PaginationButton
              icon={<ChevronLeft className="h-4 w-4" />}
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            />

            <div className="flex items-center gap-1 px-3">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = currentPage - 2 + i;
                if (currentPage <= 3) pageNum = i + 1;
                else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;

                if (pageNum > 0 && pageNum <= totalPages) {
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold transition-all duration-200
                        ${currentPage === pageNum
                          ? 'bg-brand-green-medium text-white shadow-md hover:bg-brand-green-dark hover:shadow-lg hover:-translate-y-0.5'
                          : 'text-gray-600 hover:bg-white hover:text-brand-green-medium hover:shadow-md hover:-translate-y-0.5 border border-transparent hover:border-gray-200'}`}
                    >
                      {pageNum}
                    </button>
                  );
                }
                return null;
              })}
              {totalPages > 5 && currentPage < totalPages - 2 && (
                <>
                  <span className="text-subtle px-1">...</span>
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-semibold text-gray-600 hover:bg-white hover:text-brand-green-medium hover:shadow-md hover:-translate-y-0.5 border border-transparent hover:border-gray-200 transition-all duration-200"
                  >
                    {totalPages}
                  </button>
                </>
              )}
            </div>

            <PaginationButton
              icon={<ChevronRight className="h-4 w-4" />}
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || totalPages === 0}
            />
            <PaginationButton
              icon={<ChevronsRight className="h-4 w-4" />}
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages || totalPages === 0}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function PaginationButton({ icon, onClick, disabled }: { icon: React.ReactNode; onClick: () => void; disabled: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`p-1.5 rounded-lg flex items-center justify-center transition-all duration-200
        ${disabled
          ? 'text-gray-300 cursor-not-allowed bg-transparent'
          : 'text-gray-500 hover:bg-white hover:text-brand-green-medium hover:shadow-md hover:-translate-y-0.5 border border-transparent hover:border-gray-200'}`}
    >
      {icon}
    </button>
  );
}

function AnimatedCheckbox({ checked, onChange, label }: { checked: boolean, onChange: (checked: boolean) => void, label: string }) {
  return (
    <label className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50 cursor-pointer transition-colors">
      <div className="relative flex items-center justify-center">
        <input
          type="checkbox"
          className="peer appearance-none w-[18px] h-[18px] border border-control rounded-[3px] bg-white checked:bg-brand-green-medium checked:border-brand-green-medium transition-all duration-200 cursor-pointer"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <svg
          className={`absolute w-3 h-3 text-white pointer-events-none transition-transform duration-300 ${checked ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span className="text-[14px] text-gray-700 font-medium whitespace-nowrap">{label}</span>
    </label>
  );
}

function FilterPopup({
  options,
  selected,
  onChange,
  isOpen,
  onClose,
}: {
  options: FilterOption[],
  selected: string[],
  onChange: (selected: string[]) => void,
  isOpen: boolean,
  onClose: () => void,
}) {
  const tx = useText();
  const tFilters = useTranslations('grievanceList.filters');
  const popupRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Filtering is server-side: an empty selection means "no constraint", i.e. All.
  const isAllSelected = selected.length === 0;

  const handleToggleSingle = (value: string, checked: boolean) => {
    if (checked) {
      onChange([...selected, value]);
    } else {
      onChange(selected.filter(v => v !== value));
    }
  };

  return (
    <div
      ref={popupRef}
      onClick={(e) => e.stopPropagation()}
      className="absolute z-30 mt-2 w-max pr-0 min-w-[160px] bg-white border border-gray-200 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] rounded-lg flex flex-col font-normal top-full left-0 overflow-hidden"
    >
      <div className="flex flex-col divide-y divide-gray-100">
        {options.length === 0 ? (
          <div className="px-4 py-4 text-sm text-subtle whitespace-nowrap">{tFilters('noOptions')}</div>
        ) : (
          <>
            <AnimatedCheckbox
              label={tFilters('all')}
              checked={isAllSelected}
              onChange={() => onChange([])}
            />
            {options.map(option => (
              <AnimatedCheckbox
                key={option.value}
                label={tx(option.label)}
                checked={selected.includes(option.value)}
                onChange={(checked) => handleToggleSingle(option.value, checked)}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
