"use client";

import { useTranslations } from 'next-intl';
import { useEffect, useId, useMemo, useState } from 'react';
import { User, Save, Loader2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
// eslint-disable-next-line boundaries/dependencies
import { useGrievanceOptions, useRoleLevelNames } from '@/features/metadata/hooks/useMetadata';
import { AnimatedSelect } from '@/components/submitter-identity/SI-Dropdown';
import { ReviewReassignmentPopup } from './ReviewReassignmentPopup';
import type { GrievanceChangeResponseData, GrievanceTimelineData, ReassignGrievancePayload } from '../../types';
import { isTerminalStatus } from '../../utils/mapGrievance';
import { CharacterCounter } from '@/components/ui/CharacterCounter';
import { REASON_MAX_LENGTH } from '@/lib/validation/lengthLimits';
import { useText } from '@/i18n/useText';

function withDesignation(name: string, designation?: string | null): string {
  return designation ? `${name} (${designation})` : name;
}

interface CaseManagementProps {
  canManageCase: boolean;
  ticketNumber?: string | null;
  timelineData?: GrievanceTimelineData | null;
  onReassign?: (payload: ReassignGrievancePayload) => Promise<unknown>;
  onDecideReassignment?: (
    name: string,
    decision: 'Approved' | 'Rejected',
    comments: string
  ) => Promise<GrievanceChangeResponseData | void>;
  isTerminal?: boolean;
}

export function CaseManagement({
  canManageCase,
  ticketNumber,
  timelineData,
  onReassign,
  onDecideReassignment,
  isTerminal: propIsTerminal,
}: CaseManagementProps) {
  const tx = useText();
  const tUi = useTranslations();
  const activeTicket = ticketNumber || timelineData?.ticket_number || '';
  const optionsData = useAppSelector((state) => state.metadata?.grievanceOptions);
  const categorySelectId = useId();
  const t = useTranslations('caseDetail');
  const officerSelectId = useId();
  const grievanceTypeSelectId = useId();

  const [category, setCategory] = useState<string>('');
  const [targetOfficer, setTargetOfficer] = useState<string>('');
  const [targetGrievanceType, setTargetGrievanceType] = useState<string>('');
  const [reassignReason, setReassignReason] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [showViewPopup, setShowViewPopup] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // The service sends the category under `summary` (SubmitterDetails reads it there too).
  const initialCategory = timelineData?.summary?.service_category || timelineData?.service_category || '';
  const initialOfficer = timelineData?.assignment?.assigned_to || '';
  const initialOfficerName = timelineData?.assignment?.assigned_to_name || '';
  const initialOfficerLevel = timelineData?.assignment?.level_name || '';
  const currentDepartment = timelineData?.assignment?.department || '';
  const activeReassignment = timelineData?.assignment?.active_reassignment_request;
  const user = useAppSelector((state) => state.auth?.user);
  // Both are the backend User id. Require user_id so two missing ids never count as a match.
  const isApprover = !!activeReassignment && !!user?.user_id && activeReassignment.pending_with_id === user.user_id;

  const currentStatus = timelineData?.status || timelineData?.current_status || '';
  const resolvedIsTerminal =
    propIsTerminal ?? isTerminalStatus(currentStatus, optionsData?.statuses);

  // Re-sync only when the ticket or its server-side category actually
  // changes. Keying on the whole timelineData object reset the form on every
  // timeline refetch (status change, comment, the refetch after a reassign),
  // wiping a half-typed justification.
  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setCategory(initialCategory);
    setTargetOfficer(initialOfficer);
    setTargetGrievanceType('');
    setReassignReason('');
  }, [activeTicket, initialCategory, initialOfficer]);

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    // Types belong to a category, so a previous pick never carries over.
    setTargetGrievanceType('');
    if (val !== initialCategory) {
      setTargetOfficer('');
    } else {
      setTargetOfficer(initialOfficer);
    }
  };

  const { data: deptOptions, isLoading: isLoadingOfficers } = useGrievanceOptions(
    {
      service_category: category,
      ticket_number: activeTicket || undefined,
      // The type decides whether the case turns sensitive, which narrows the officers.
      grievance_type: category !== initialCategory ? targetGrievanceType || undefined : undefined,
    },
    { skip: !category }
  );

  const roleLevelNames = useRoleLevelNames({ skip: !canManageCase });

  const categoryOptions = useMemo(() => {
    return (optionsData?.service_categories ?? [])
      .map((c) => c.category_name)
      .filter(Boolean)
      .map((name) => ({ value: name, label: name }));
  }, [optionsData]);

  // Moving to another category also needs one of that category's grievance types.
  const isCategoryChange = Boolean(category) && category !== initialCategory;
  const grievanceTypeOptions = useMemo(
    () =>
      (deptOptions?.grievance_types ?? [])
        .filter((g) => g.service_category === category)
        .map((g) => ({ value: g.grievance_type_id, label: g.type_name })),
    [deptOptions, category]
  );

  // The options list only holds categories with a staffed desk; the case's own
  // category must still show as selected when it isn't in it.
  const categorySelectOptions = useMemo(
    () =>
      initialCategory && !categoryOptions.some((o) => o.value === initialCategory)
        ? [{ value: initialCategory, label: initialCategory }, ...categoryOptions]
        : categoryOptions,
    [categoryOptions, initialCategory]
  );

  // The assigned officer's rung on this case comes with the timeline; anyone else's is
  // the one on their desk.
  const officerOptions = useMemo(() => {
    return (deptOptions?.officers || []).map((o) => ({
      value: o.user_id,
      label: withDesignation(
        o.full_name,
        (o.user_id === initialOfficer && initialOfficerLevel) || roleLevelNames.get(o.role_level)
      ),
    }));
  }, [deptOptions, roleLevelNames, initialOfficer, initialOfficerLevel]);

  const assignedOfficerLabel = withDesignation(
    initialOfficerName || t('assignedOfficer'),
    initialOfficerLevel
  );

  // The officers list leaves out the caller and is only loaded per category, so
  // the assigned officer is added from the timeline when it isn't in it. Its
  // label is the full name, never the email.
  const officerSelectOptions = useMemo(
    () =>
      initialOfficer && category === initialCategory && !officerOptions.some((o) => o.value === initialOfficer)
        ? [{ value: initialOfficer, label: assignedOfficerLabel }, ...officerOptions]
        : officerOptions,
    [officerOptions, initialOfficer, assignedOfficerLabel, category, initialCategory]
  );

  if (!canManageCase && !isApprover && !resolvedIsTerminal) return null;

  const isReassignment =
    (category && category !== initialCategory) || (targetOfficer !== initialOfficer);

  const handleSave = async () => {
    if (!onReassign || !activeTicket) return;
    setFeedback(null);
    if (isCategoryChange && isLoadingOfficers) return;
    if (isCategoryChange && grievanceTypeOptions.length > 0 && !targetGrievanceType) {
      setFeedback({ type: 'error', message: t('chooseGrievanceType', { category }) });
      return;
    }
    setIsSaving(true);

    try {
      if (isReassignment) {
        const result = (await onReassign({
          // Always sent: the service picks the receiving desk from the officer and the category together.
          target_category: category || undefined,
          target_grievance_type: isCategoryChange ? targetGrievanceType || undefined : undefined,
          // With no category to go on, the case's current desk stands in for it.
          target_department: category ? undefined : currentDepartment || undefined,
          target_officer: targetOfficer || undefined,
          reason: reassignReason.trim() || undefined,
        })) as GrievanceChangeResponseData | undefined;

        const isPending = result?.change_request?.status === 'Pending';
        const msg = isPending
          ? 'Reassignment request submitted (pending supervisor approval)'
          : tx('Case reassigned to {category}', { category });

        // Moving the case to a sensitive type sends its anonymous submitter a link and PIN (STG-528).
        setFeedback({
          type: 'success',
          message: result?.guest_access_issued ? `${msg}. ${t('guestLinkSent')}` : msg,
        });
        setReassignReason('');
        // A pending request leaves the server department unchanged, so the
        // effect above won't fire — reset the dropdown here instead of
        // leaving the form armed to resubmit the same request.
        if (isPending) setCategory(initialCategory);
      } else {
        setFeedback({ type: 'success', message: 'No changes to save' });
      }
      setTimeout(() => setFeedback(null), 4000);
    } catch (err) {
      // The thunk rejects with the message string itself (unwrap() rethrows it), not an Error.
      const msg =
        typeof err === 'string' && err
          ? err
          : err instanceof Error && err.message
            ? err.message
            : 'Failed to request reassignment';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-line-soft shadow-sm flex flex-col">
      {/* Header spanning full width */}
      <div className="flex items-center gap-3 p-5 border-b border-gray-200 bg-white rounded-t-xl">
        <User className="h-6 w-6 text-blue-700 fill-blue-700" />
        <h3 className="text-md font-bold text-ink-night">{tUi("caseDetailPanel.caseManagement")}</h3>
      </div>

      {/* Content Area */}
      <div className="p-5 flex flex-col gap-4">
        {feedback && (
          <div
            className={`flex items-start gap-2 p-2.5 rounded-lg text-xs font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-brand-green-dark border border-brand-green-dark/25'
                : 'bg-red-50 text-icon-red border border-icon-red/25'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-danger shrink-0" />
            )}
            <span className="min-w-0 break-words [overflow-wrap:anywhere]">{tx(feedback.message)}</span>
          </div>
        )}

        {activeReassignment && (
          <div className="flex flex-col gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg mb-2">
            <div className="flex items-center gap-2 text-blue-800 text-sm font-semibold">
              <RefreshCw className="h-4 w-4" />
              {tUi("caseDetailPanel.reassignmentPending")}
            </div>
            <p className="text-xs text-blue-700">
              {tx('A request to reassign to {category} is pending.', { category: activeReassignment.changes?.find(c => c.fieldname === 'service_category')?.new_value || tx('another category') })}
            </p>
            <button
              onClick={() => setShowViewPopup(true)}
              className="mt-1 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-md transition-colors cursor-pointer"
            >
              {isApprover ? tx('Review Request') : tx('View Request')}
            </button>
          </div>
        )}

        {resolvedIsTerminal ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-brand-green-deep">{tUi("reviewPopups.category")}</span>
              <div className="w-full border border-icon-slate/25 bg-gray-50/80 rounded-lg px-3 py-2.5 text-sm text-ink font-medium">
                {initialCategory || tx('None')}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-brand-green-deep">{tUi("reviewPopups.officer")}</span>
              <div className="w-full border border-icon-slate/25 bg-gray-50/80 rounded-lg px-3 py-2.5 text-sm text-ink font-medium">
                {officerOptions.find((o) => o.value === initialOfficer)?.label || (initialOfficer ? assignedOfficerLabel : tx('Unassigned'))}
              </div>
            </div>

            <div className="text-xs text-gray-500 italic mt-0.5">
              {tx('This case cannot be reassigned. Status: {status}', { status: tx(currentStatus || 'Closed') })}
            </div>
          </div>
        ) : canManageCase ? (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={categorySelectId} className="text-[13px] font-semibold text-brand-green-deep">
                {tUi("reviewPopups.category")}
              </label>
              <AnimatedSelect
                id={categorySelectId}
                placeholder={tUi("caseDetailPanel.selectCategory")}
                value={category}
                onChange={handleCategoryChange}
                options={categorySelectOptions}
              />
            </div>

            {isCategoryChange && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor={grievanceTypeSelectId} className="text-[13px] font-semibold text-brand-green-deep">
                  {t('grievanceType')}
                </label>
                <AnimatedSelect
                  id={grievanceTypeSelectId}
                  placeholder={isLoadingOfficers ? t('loadingTypes') : t('selectGrievanceType')}
                  value={targetGrievanceType}
                  onChange={setTargetGrievanceType}
                  options={grievanceTypeOptions}
                  disabled={isLoadingOfficers}
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor={officerSelectId} className="text-[13px] font-semibold text-brand-green-deep">
                {tUi("caseDetailPanel.officerOptional")}
              </label>
              <AnimatedSelect
                id={officerSelectId}
                placeholder={isLoadingOfficers ? tx('Loading officers...') : tx('Select Officer')}
                value={targetOfficer}
                onChange={setTargetOfficer}
                options={officerSelectOptions}
                disabled={isLoadingOfficers || !category}
              />
            </div>

            {/* Reason for Reassignment (visible when category is modified) */}
            {isReassignment && (
              <div className="flex flex-col gap-1.5 p-3 bg-amber border border-amber rounded-lg">
                <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                  <RefreshCw className="h-3.5 w-3.5 text-ink" />
                  <span id="reassign-justification-label">{tUi("caseDetailPanel.reassignmentJustification")}</span>
                </div>
                <p className="text-[11px] text-ink leading-tight">
                  {tUi("caseDetailPanel.juniorOfficerReassignmentRequestsWill")}
                </p>
                <textarea
                  rows={2}
                  aria-labelledby="reassign-justification-label"
                  value={reassignReason}
                  maxLength={REASON_MAX_LENGTH}
                  aria-describedby="reassign-reason-count"
                  onChange={(e) => setReassignReason(e.target.value)}
                  placeholder={tUi("caseDetailPanel.provideJustificationForRoutingTo")}
                  className="w-full mt-1 border border-amber rounded-md p-2 text-xs text-ink bg-white focus:outline-none focus:ring-1 focus:ring-amber resize-none"
                />
                <CharacterCounter id="reassign-reason-count" count={reassignReason.length} max={REASON_MAX_LENGTH} className="text-right" />
              </div>
            )}

            <button
              type="button"
              disabled={isSaving || (isCategoryChange && isLoadingOfficers)}
              onClick={handleSave}
              className="w-full py-2.5 bg-brand-green-lively hover:bg-brand-green-forest text-white font-bold text-sm rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-xs mt-1 cursor-pointer disabled:opacity-60"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSaving ? tx('Saving…') : isReassignment ? tx('Submit Reassignment Request') : tx('Save Changes')}
            </button>
          </>
        ) : null}
      </div>

      {showViewPopup && activeReassignment && (
        <ReviewReassignmentPopup
          request={activeReassignment}
          onClose={() => setShowViewPopup(false)}
          readOnly={!isApprover}
          onDecide={
            isApprover && onDecideReassignment
              ? async (decision, comments) => {
                  const result = await onDecideReassignment(activeReassignment.name, decision, comments);
                  if (result?.guest_access_issued) {
                    setFeedback({ type: 'success', message: t('guestLinkSent') });
                    setTimeout(() => setFeedback(null), 4000);
                  }
                }
              : async () => {} // Read-only view: the popup hides the decision buttons, so this never runs
          }
        />
      )}
    </div>
  );
}
