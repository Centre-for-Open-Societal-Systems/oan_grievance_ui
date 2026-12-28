'use client';

import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Save, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ApiError } from '@/lib/api';
import { errorIdFor, FieldError } from '@/components/ui/FieldError';
import { RequiredMark } from '@/components/ui/RequiredMark';
import { useModalA11y } from '@/components/ui/useModalA11y';
import type { AreaLevel } from '@/features/metadata';
import { AnimatedSelect } from './AnimatedSelect';
import { ReportsToSelect } from './ReportsToSelect';
import { AreaSelect, parentPathOf, type AreaChoice } from './AreaSelect';
import { CategoryCoverageField, type CategoryCoverage } from './CategoryCoverageField';
import { UserSearchField } from './UserSearchField';
import { createOfficer, fetchOfficerCandidates } from '../api/officerApi';
import { useDepartmentOptions } from '../hooks/useDepartmentOptions';
import { useDesignations } from '../hooks/useDesignations';
import { useL2OfficerOptions } from '../hooks/useL2OfficerOptions';
import { useServiceCategoryOptions } from '../hooks/useServiceCategoryOptions';
import type { OfficerBackendStatus, OfficerCandidate, OfficerLevel, OfficerRole, RegistryPrefill } from '../types';

type FormField = 'user' | 'location' | 'serviceCategories';

/** The select's value for "no department": the desks that belong to none. */
const NO_DEPARTMENT = '';

const FIELD_IDS: Record<FormField, string> = {
  user: 'add-officer-user',
  location: 'add-officer-location',
  serviceCategories: 'add-officer-categories',
};

const NO_CHOICE: AreaChoice = { area: null, parentPath: null };
interface AddNodalOfficerModalProps {
  isOpen: boolean;
  onClose: () => void;
  role: OfficerRole;
  /** Required when `role` is `'Officer'`; ignored (and never sent) for a Reviewer. */
  level?: OfficerLevel;
  /** On the first rung only: the rung whose officers this one can report to. Shows the "Reports To" field. */
  supervisorLevel?: OfficerLevel;
  supervisorLabel?: string;
  /** The deepest area this rung is placed at (Kebele for the first rung); none for a Reviewer. */
  areaLevel?: AreaLevel;
  tabLabel: string;
  onCreated: () => void;
}

/**
 * Places a registered account on a rung via `POST /api/v1/officers`. The admin searches for the person
 * (`GET /officers/candidates`) instead of typing their details; once chosen, the form asks for what the
 * tab needs: the designation (the service's positions for that level), the location down to the level the
 * rung works at, who they report to (officers of the area above, in that area), and the categories they
 * cover. The backend takes no password: the account already exists with its own login.
 */
export function AddNodalOfficerModal({
  isOpen,
  onClose,
  role,
  level,
  supervisorLevel,
  supervisorLabel,
  areaLevel,
  tabLabel,
  onCreated,
}: AddNodalOfficerModalProps) {
  const t = useTranslations('userManagement.add');
  const isReviewer = role === 'Reviewer';

  const [user, setUser] = useState<OfficerCandidate | null>(null);
  const [prefill, setPrefill] = useState<RegistryPrefill | null>(null);
  const [registryStatus, setRegistryStatus] = useState<'loading' | NonNullable<OfficerCandidate['registry_status']> | null>(null);
  const prefillRequest = useRef<AbortController | null>(null);
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState(NO_DEPARTMENT);
  const [location, setLocation] = useState<AreaChoice>(NO_CHOICE);
  const [reportsTo, setReportsTo] = useState('');
  const [coverage, setCoverage] = useState<CategoryCoverage[]>([]);
  const [hasPendingCategory, setHasPendingCategory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<FormField, string>>>({});

  const needsLocation = !isReviewer && !!areaLevel;
  const { designations } = useDesignations(isOpen && !!user && !isReviewer, level);
  const {
    options: supervisorOptions,
    isLoading: isSupervisorsLoading,
    isError: isSupervisorsError,
    retry: retrySupervisors,
  } = useL2OfficerOptions(
    isOpen && !!user && !!supervisorLevel,
    supervisorLevel,
    location.parentPath ?? undefined,
    true,
    coverage.map((entry) => entry.category),
    true,
    department || undefined
  );
  const { options: departmentList } = useDepartmentOptions(isOpen && !!user);
  // Every category there is, whether or not it has a desk yet; once a department is chosen, only the ones it has a desk for.
  const { options: categoryList, isLoading: isCategoriesLoading } = useServiceCategoryOptions(undefined, department || undefined);

  const clearPrefill = () => {
    prefillRequest.current?.abort();
    setPrefill(null);
    setRegistryStatus(null);
  };

  const resetForm = () => {
    clearPrefill();
    setUser(null);
    setDesignation('');
    setDepartment(NO_DEPARTMENT);
    setLocation(NO_CHOICE);
    setReportsTo('');
    setCoverage([]);
    setHasPendingCategory(false);
    setFormError(null);
    setErrors({});
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const dialogRef = useModalA11y<HTMLDivElement>(isOpen, handleClose);

  if (!isOpen) return null;

  /** Fills the form with what the Staff registry holds; the admin can change any of it. */
  const loadPrefill = async (keycloakId: string) => {
    const controller = new AbortController();
    prefillRequest.current = controller;
    setRegistryStatus('loading');
    try {
      const data = await fetchOfficerCandidates({ role, keycloak_id: keycloakId }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      const [person] = data.candidates;
      setRegistryStatus(person?.registry_status ?? 'unavailable');
      const found = person?.prefill;
      if (!found) return;
      setPrefill(found);
      setUser((current) => (current ? { ...current, phone: found.phone || current.phone } : current));
      if (!isReviewer) setDesignation(found.designation ?? '');
      setDepartment(found.department ?? NO_DEPARTMENT);
      const area = areaLevel ? found.areas[areaLevel] : undefined;
      if (area && needsLocation) {
        setLocation({ area: { id: area.id, name: area.name, pathCode: area.path_code }, parentPath: parentPathOf(area.path_code) });
      }
      setReportsTo(found.reports_to ?? '');
    } catch {
      // The form still works by hand.
      if (!controller.signal.aborted) setRegistryStatus('unavailable');
    }
  };

  const pickUser = (candidate: OfficerCandidate | null) => {
    clearPrefill();
    setUser(candidate);
    setErrors((prev) => ({ ...prev, user: undefined }));
    if (candidate?.keycloak_id) void loadPrefill(candidate.keycloak_id);
    if (!candidate) {
      // What was chosen below belonged to that person.
      setDesignation('');
      setDepartment(NO_DEPARTMENT);
      setLocation(NO_CHOICE);
      setReportsTo('');
      setCoverage([]);
      setHasPendingCategory(false);
    }
  };

  const changeDepartment = (next: string) => {
    if (next === department) return;
    setDepartment(next);
    // The categories, and the supervisors who sit on them, belong to the department they were picked under.
    setCoverage([]);
    setReportsTo('');
    setHasPendingCategory(false);
    setErrors((prev) => ({ ...prev, serviceCategories: undefined }));
  };

  const changeLocation = (choice: AreaChoice) => {
    setLocation(choice);
    // The supervisors are those of the area above; a different one makes the old pick stale.
    setReportsTo('');
    setErrors((prev) => ({ ...prev, location: undefined }));
  };

  const changeCoverage = (next: CategoryCoverage[]) => {
    setCoverage(next);
    if (next.length > 0) setErrors((prev) => ({ ...prev, serviceCategories: undefined }));
  };

  // Positions are per rung: a registry designation the rung does not have is not sent.
  const chosenDesignation = designations.includes(designation) ? designation : '';
  const fromRegistry = (matches: boolean) =>
    matches ? <span className="ml-2 text-[11px] font-medium text-brand-green-dark bg-brand-wash border border-brand-green-dark/25 rounded px-1.5 py-0.5">{t('fromRegistry')}</span> : null;
  const prefillArea = areaLevel ? prefill?.areas[areaLevel] : undefined;
  const unmatched = [
    ...Object.values(prefill?.unmatched ?? {}),
    ...(!isReviewer && prefill?.designation && designations.length > 0 && !designations.includes(prefill.designation)
      ? [prefill.designation]
      : []),
  ];

  const handleAdd = async () => {
    const found: Partial<Record<FormField, string>> = {};
    if (!user) found.user = t('userRequired');
    if (user && needsLocation && !location.area) found.location = t('locationRequired');
    if (user && (coverage.length === 0 || hasPendingCategory)) {
      found.serviceCategories = hasPendingCategory ? t('categoryNotAdded') : t('categoriesRequired');
    }
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = (['user', 'location', 'serviceCategories'] as const).find((key) => found[key]);
      if (first) document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }
    if (!user || registryStatus === 'loading') return;

    setIsSubmitting(true);
    setFormError(null);
    try {
      await createOfficer({
        role,
        full_name: user.full_name,
        level: isReviewer ? null : level,
        department: department || null,
        email: user.email,
        // The service places an officer on whole categories; the type picks only narrow what the admin intended.
        service_categories: coverage.map((entry) => entry.category),
        phone: user.phone || null,
        designation: chosenDesignation || null,
        // A Grievance account with its own password is placed as it is.
        ...(user.delegated && user.keycloak_id ? { keycloak_id: user.keycloak_id } : {}),
        region: location.area?.id ?? null,
        // A new officer always starts Active; an admin changes it later from Edit.
        status: 'Active' satisfies OfficerBackendStatus,
        reports_to: supervisorLevel && supervisorOptions.some((option) => option.value === reportsTo) ? reportsTo : null,
      });
      onCreated();
      resetForm();
      onClose();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t('createFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldError = (field: FormField) =>
    errors[field] ? <FieldError id={errorIdFor(FIELD_IDS[field])}>{errors[field]}</FieldError> : null;

  return createPortal(
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-nodal-officer-title"
        className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
      >
        <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
          <h2 id="add-nodal-officer-title" className="text-xl font-bold text-ink">{t('addTitle', { tab: tabLabel })}</h2>
          <button type="button" onClick={handleClose} className="text-gray-400 hover:text-danger-ink transition-all duration-300 p-1.5 rounded-full hover:bg-red-50 hover:rotate-90 hover:scale-110">
            <X size={20} />
          </button>
        </div>

        {/* noValidate: the browser's own bubbles would pre-empt the inline messages below. */}
        <form className="contents" onSubmit={(e) => { e.preventDefault(); void handleAdd(); }} noValidate>
          <div className="p-8 overflow-y-auto min-h-0 flex-1 flex flex-col gap-6">
            {formError && (
              <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-danger-ink">{formError}</div>
            )}

            <div className="flex flex-col gap-2">
              <label htmlFor={FIELD_IDS.user} className="text-sm font-bold text-ink">
                {t('findUser')} <RequiredMark />
              </label>
              <UserSearchField
                id={FIELD_IDS.user}
                role={role}
                level={isReviewer ? undefined : level}
                selected={user}
                onSelect={pickUser}
                invalid={!!errors.user}
                describedBy={errors.user ? errorIdFor(FIELD_IDS.user) : undefined}
              />
              {fieldError('user')}
              {registryStatus && (
                <p role="status" className={`text-xs ${registryStatus === 'unavailable' ? 'text-amber-700' : 'text-gray-500'}`}>
                  {t(`registry_${registryStatus}`)}
                  {unmatched.length > 0 ? ` ${t('registryUnmatched', { values: unmatched.join(', ') })}` : ''}
                </p>
              )}
            </div>

            {user && registryStatus !== 'loading' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  {!isReviewer && (
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label htmlFor="add-officer-designation" className="text-sm font-bold text-ink">
                        {t('designation')}
                        {fromRegistry(!!chosenDesignation && chosenDesignation === prefill?.designation)}
                      </label>
                      <AnimatedSelect
                        id="add-officer-designation"
                        options={designations}
                        value={chosenDesignation}
                        onChange={setDesignation}
                        placeholder={designations.length > 0 ? t('designationPlaceholder') : t('noDesignations')}
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label htmlFor="add-officer-department" className="text-sm font-bold text-ink">
                      {t('department')}
                      {fromRegistry(!!department && department === prefill?.department)}
                    </label>
                    <AnimatedSelect
                      id="add-officer-department"
                      options={[{ value: NO_DEPARTMENT, label: t('departmentPlaceholder') }, ...departmentList]}
                      value={department}
                      onChange={changeDepartment}
                      placeholder={t('departmentPlaceholder')}
                    />
                    <p className="text-xs text-gray-500">{department ? t('departmentCategoriesHint') : t('departmentOptionalHint')}</p>
                  </div>

                  {needsLocation && areaLevel && (
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label htmlFor={FIELD_IDS.location} className="text-sm font-bold text-ink">
                        {t(`area${areaLevel}`)} <RequiredMark />
                        {fromRegistry(!!prefillArea && location.area?.id === prefillArea.id)}
                      </label>
                      <AreaSelect
                        initial={location.area}
                        id={FIELD_IDS.location}
                        level={areaLevel}
                        onChange={changeLocation}
                        invalid={!!errors.location}
                        describedBy={errors.location ? errorIdFor(FIELD_IDS.location) : undefined}
                      />
                      {fieldError('location')}
                    </div>
                  )}
                </div>

                <div
                  id={FIELD_IDS.serviceCategories}
                  role="group"
                  tabIndex={-1}
                  aria-labelledby={`${FIELD_IDS.serviceCategories}-label`}
                  aria-describedby={errors.serviceCategories ? errorIdFor(FIELD_IDS.serviceCategories) : undefined}
                  className="flex flex-col gap-2"
                >
                  <span id={`${FIELD_IDS.serviceCategories}-label`} className="text-sm font-bold text-ink">
                    {t('serviceCategories')} <RequiredMark />
                  </span>
                  <CategoryCoverageField
                    key={department || 'no-department'}
                    idPrefix="add-officer"
                    coverage={coverage}
                    onChange={changeCoverage}
                    categories={categoryList}
                    isCategoriesLoading={isCategoriesLoading}
                    onPendingChange={setHasPendingCategory}
                  />
                  {fieldError('serviceCategories')}
                </div>

                {supervisorLevel && (
                  <div className="flex flex-col gap-2">
                    <label htmlFor="add-officer-reports-to" className="text-sm font-bold text-ink">
                      {t('reportsTo', { supervisor: supervisorLabel ?? '' })}
                      {fromRegistry(
                        !!reportsTo && reportsTo === prefill?.reports_to && supervisorOptions.some((option) => option.value === reportsTo)
                      )}
                    </label>
                    <ReportsToSelect
                      id="add-officer-reports-to"
                      options={supervisorOptions}
                      value={reportsTo}
                      onChange={setReportsTo}
                      supervisorLabel={supervisorLabel ?? ''}
                      noLocationText={location.area ? null : t('reportsToWaiting')}
                      hasCategories={coverage.length > 0}
                      isLoading={isSupervisorsLoading}
                      isError={isSupervisorsError}
                      onRetry={retrySupervisors}
                    />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="px-8 py-5 flex justify-end gap-4 mt-4 border-t border-gray-100">
            <button type="button" onClick={handleClose} disabled={isSubmitting} className="px-8 py-2.5 border border-ink-slate text-ink-slate rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors disabled:opacity-50">
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || registryStatus === 'loading'}
              className="px-6 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white rounded-lg text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <Save size={18} />
              {isSubmitting ? t('adding') : t('add')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
