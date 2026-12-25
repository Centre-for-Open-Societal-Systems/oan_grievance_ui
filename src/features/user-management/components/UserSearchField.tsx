'use client';

import { useEffect, useId, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { ApiError } from '@/lib/api';
import { fetchOfficerCandidates, searchDirectory } from '../api/officerApi';
import type { DirectoryUser, OfficerCandidate, OfficerPick, OfficerRole } from '../types';

const SEARCH_DEBOUNCE_MS = 300;
/** Nothing is listed until the admin has typed this much, so focusing the box shows no one. */
const MIN_QUERY_LENGTH = 2;

interface UserSearchFieldProps {
  id: string;
  role: OfficerRole;
  /** The chosen account; the search box turns into a card showing who it is. */
  selected: OfficerPick | null;
  onSelect: (candidate: OfficerPick | null) => void;
  invalid?: boolean;
  describedBy?: string;
}

/**
 * Keycloak accounts first, then Grievance accounts Keycloak did not return. A Grievance account with a
 * password of its own is placed as it is; anything else is placed through its Keycloak account.
 */
export function mergeResults(directory: DirectoryUser[], candidates: OfficerCandidate[]): OfficerPick[] {
  const byEmail = new Map(candidates.map((candidate) => [candidate.email.toLowerCase(), candidate]));
  const picks = directory.map((account): OfficerPick => {
    const email = account.email.toLowerCase();
    const known = email ? byEmail.get(email) : undefined;
    byEmail.delete(email);
    const createFromKeycloak = !known || known.delegated;
    return {
      name: known?.name ?? account.keycloak_id,
      full_name: known?.full_name || account.full_name,
      email: account.email,
      phone: known?.phone || account.phone,
      delegated: known?.delegated ?? true,
      source: 'keycloak',
      keycloakId: account.keycloak_id,
      createFromKeycloak,
      officerRole: account.officer_role,
    };
  });
  const local = [...byEmail.values()].map((candidate): OfficerPick => ({ ...candidate, source: 'grievance' }));
  return [...picks, ...local];
}

/**
 * Finds a person in Keycloak by name, email or username (`GET /api/v1/officers/directory?q=`), alongside
 * the accounts already in Grievance, so the admin picks instead of typing. If Keycloak cannot be
 * searched, the Grievance accounts are still listed, under the reason.
 */
export function UserSearchField({ id, role, selected, onSelect, invalid, describedBy }: UserSearchFieldProps) {
  const t = useTranslations('userManagement.add');
  const listId = useId();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<OfficerPick[]>([]);
  const [directoryError, setDirectoryError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const searched = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (selected || !isOpen || searched.length < MIN_QUERY_LENGTH) return;
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true);
    setFailed(false);
    Promise.allSettled([
      searchDirectory(searched, { signal: controller.signal }),
      fetchOfficerCandidates({ role, q: searched || undefined }, { signal: controller.signal }),
    ]).then(([directory, local]) => {
      if (controller.signal.aborted) return;
      setResults(
        mergeResults(
          directory.status === 'fulfilled' ? (directory.value.users ?? []) : [],
          local.status === 'fulfilled' ? (local.value.candidates ?? []) : []
        )
      );
      setDirectoryError(
        directory.status === 'rejected'
          ? directory.reason instanceof ApiError
            ? directory.reason.message
            : t('directoryFailed')
          : null
      );
      setFailed(directory.status === 'rejected' && local.status === 'rejected');
      setIsLoading(false);
    });
    return () => controller.abort();
  }, [role, searched, isOpen, selected, t]);

  const showList = isOpen && query.trim().length >= MIN_QUERY_LENGTH;

  if (selected) {
    return (
      <div className="flex items-center justify-between gap-3 border border-[#16A34A]/40 bg-[#16A34A]/5 rounded-lg px-4 py-2.5">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{selected.full_name}</p>
          <p className="text-xs text-gray-500 truncate">
            {selected.email}
            {selected.phone ? ` · ${selected.phone}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onSelect(null);
            setQuery('');
          }}
          aria-label={t('changeUser')}
          className="text-gray-400 hover:text-red-500 p-1 rounded-full shrink-0"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* The icon is centred on the input alone: the list below is in this field's flow, so it must not count. */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsOpen(false);
          }}
          placeholder={t('searchPlaceholder')}
          className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] text-gray-700 placeholder:text-gray-400 transition-colors aria-invalid:border-red-400"
        />
      </div>
      {/* In the flow, not floating: inside a dialog's scrolling body a floating list is clipped to whatever room is left below the box. */}
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="mt-1 w-full max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg"
        >
          {isLoading || searched !== query.trim() ? (
            <li className="px-4 py-3 text-sm text-gray-400">{t('searching')}</li>
          ) : failed ? (
            <li className="px-4 py-3 text-sm text-red-600">{t('searchFailed')}</li>
          ) : (
            <>
              {directoryError && (
                <li role="alert" className="px-4 py-2.5 text-xs text-amber-700 bg-amber-50">
                  {directoryError} {t('localOnly')}
                </li>
              )}
              {results.length === 0 && <li className="px-4 py-3 text-sm text-gray-400">{t('noUsers')}</li>}
              {results.map((candidate) => {
                // Someone already on a desk, or with no email to sign the record with, cannot be added.
                const blocked = candidate.officerRole ? t('alreadyOfficer') : !candidate.email ? t('noEmail') : null;
                return (
                  <li key={candidate.keycloakId ?? candidate.name} role="option" aria-selected={false} aria-disabled={!!blocked}>
                    <button
                      type="button"
                      disabled={!!blocked}
                      onClick={() => {
                        onSelect(candidate);
                        setIsOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-gray-900 truncate">{candidate.full_name}</span>
                        <span className="text-[11px] text-gray-500 border border-gray-200 rounded px-1.5 shrink-0">
                          {t(candidate.source === 'keycloak' ? 'sourceKeycloak' : 'sourceGrievance')}
                        </span>
                      </span>
                      <span className="block text-xs text-gray-500">{candidate.email}</span>
                      {blocked && <span className="block text-xs text-amber-700">{blocked}</span>}
                    </button>
                  </li>
                );
              })}
            </>
          )}
        </ul>
      )}
    </div>
  );
}
