'use client';

import { useTranslations } from 'next-intl';
import { AnimatedSelect } from './AnimatedSelect';
import type { OfficerOption } from '../hooks/useL2OfficerOptions';

interface ReportsToSelectProps {
  id: string;
  options: OfficerOption[];
  value: string;
  onChange: (value: string) => void;
  /** Officers of the rung above, as named on the form ("Woreda Nodal Officer"). */
  supervisorLabel: string;
  /** Shown while no location is picked: the add form asks for one, the edit form keeps the current supervisor. */
  noLocationText: string | null;
  hasCategories: boolean;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

/**
 * The "Reports To" dropdown of the add and edit officer forms. It stays disabled while it has nobody to offer,
 * and its placeholder says why: no location or category yet, still loading, the request failed, or no one fits.
 */
export function ReportsToSelect({
  id,
  options,
  value,
  onChange,
  supervisorLabel,
  noLocationText,
  hasCategories,
  isLoading,
  isError,
  onRetry,
}: ReportsToSelectProps) {
  const t = useTranslations('userManagement.add');

  const placeholder =
    noLocationText !== null
      ? noLocationText
      : !hasCategories
        ? t('reportsToNeedsCategories')
        : isLoading
          ? t('reportsToLoading')
          : isError
            ? t('reportsToFailed')
            : options.length === 0
              ? t('reportsToNone', { supervisor: supervisorLabel })
              : t('reportsToPlaceholder');
  const showError = noLocationText === null && hasCategories && !isLoading && isError;

  return (
    <>
      <AnimatedSelect
        id={id}
        options={options}
        value={options.some((option) => option.value === value) ? value : ''}
        onChange={onChange}
        disabled={options.length === 0}
        placeholder={placeholder}
      />
      {showError && (
        <button type="button" onClick={onRetry} className="self-start text-xs font-semibold text-red-600 underline hover:text-red-700">
          {t('reportsToRetry')}
        </button>
      )}
    </>
  );
}
