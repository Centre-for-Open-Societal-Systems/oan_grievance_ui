"use client";

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  MessageCircle,
  FileText,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Loader2,
  RefreshCw,
  Send,
  HelpCircle,
  TrendingUp,
  UserCheck,
  CheckCircle2,
  XCircle,
  Paperclip,
} from 'lucide-react';
import type { Grievance, GrievanceTimelineData, TimelineEntry, TimelineEventItem } from '../../types';
import { audioAttachments, VoiceNotePlayer } from './VoiceNotePlayer';
import { SharedEarlierLabel } from './attachmentDisplay';
import { normalizeTimelineEntry, getInitials, type FormattedTimelineEvent, type TimelineContext } from '../../utils/mapGrievance';
import { useText } from '@/i18n/useText';

interface CommentsAndCommunicationProps {
  canManageCase: boolean;
  timelineData?: GrievanceTimelineData | null;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  grievance?: Grievance | null;
}

export function CommentsAndCommunication({
  canManageCase,
  timelineData,
  isLoading,
  error,
  onRetry,
  grievance,
}: CommentsAndCommunicationProps) {
  const tx = useText();
  const tUi = useTranslations();
  const canSeeInternal = canManageCase;
  const t = useTranslations('commentsAndCommunication');
  const [expandedMsgs, setExpandedMsgs] = useState<Record<string, boolean>>({});

  // Combine and normalize events from timelineData (or fallback to initial grievance submission if empty)
  const normalizedEvents = useMemo<FormattedTimelineEvent[]>(() => {
    const rawItems: Array<TimelineEntry | TimelineEventItem> =
      timelineData?.timeline || timelineData?.events || [];

    const isAnonymous = Boolean(timelineData?.submitter?.is_anonymous ?? grievance?.isAnonymous);
    const submitterContext: TimelineContext = {
      submitterName: isAnonymous
        ? 'Anonymous Submitter'
        : (timelineData?.submitter?.name || grievance?.submitterName || null),
      submitterType: timelineData?.submitter?.submitter_type || grievance?.submitterType || null,
      isAnonymous,
    };

    const list = rawItems.map((item, idx) => normalizeTimelineEntry(item, idx, submitterContext));

    // If no explicit submission event is in the timeline list but grievance description is available,
    // inject the initial intake submission event at the bottom/beginning
    const hasSubmission = list.some(
      (e) => e.entryType.toLowerCase() === 'submission' || e.typeLabel.toLowerCase() === 'submission'
    );

    if (!hasSubmission && (grievance?.description || timelineData?.summary?.description || grievance?.title)) {
      const desc =
        timelineData?.summary?.description || grievance?.description || grievance?.title || '';
      const submitterName =
        submitterContext.submitterName ||
        (submitterContext.submitterType ? tx('Submitter ({name})', { name: tx(submitterContext.submitterType) }) : tx('Submitter'));
      const submitterRole = submitterContext.submitterType || undefined;
      const createdDate = grievance?.submittedAt || '';

      list.push({
        id: 'initial-submission',
        entryType: 'submission',
        typeLabel: 'Submission',
        isInternal: false,
        body: desc,
        authorName: submitterName,
        authorRole: submitterRole,
        authorType: 'submitter',
        initials: getInitials(submitterName),
        formattedDate: createdDate,
        rawDate: createdDate,
      });
    }

    // Filter internal notes if caller is not an officer/admin
    return list.filter((e) => !e.isInternal || canSeeInternal);
  }, [timelineData, grievance, canSeeInternal, tx]);

  const visibleMessageCount = normalizedEvents.length;
  const isSubmissionEntry = (event: FormattedTimelineEvent) =>
    event.entryType.toLowerCase() === 'submission' || event.typeLabel.toLowerCase() === 'submission';
  // Recordings are played inline where they were made: the submitter's description and an officer's response
  // (Resolve, Reject, Request More Info, ...). Internal entries never reach a submitter: filtered out above.
  const playsVoiceNotes = (event: FormattedTimelineEvent) =>
    isSubmissionEntry(event) || (event.authorType === 'officer' && !event.isInternal);

  const toggleMsg = (id: string) => {
    setExpandedMsgs((prev) => ({
      ...prev,
      // Default to expanded (true) if undefined, so clicking toggles to false
      [id]: prev[id] === undefined ? false : !prev[id],
    }));
  };

  const isMsgExpanded = (id: string) => {
    return expandedMsgs[id] !== false; // Default expanded
  };

  const getBadgeStyle = (event: FormattedTimelineEvent) => {
    const type = event.entryType.toLowerCase();
    if (event.isInternal) {
      return {
        badgeClass: 'bg-amber text-ink border border-amber',
        icon: <AlertCircle className="h-3 w-3 shrink-0" />,
        avatarBg: 'bg-amber text-ink-strong',
        cardBg: 'bg-note-wash border border-amber text-ink',
      };
    }
    if (type === 'resolution' || type.includes('resol')) {
      return {
        badgeClass: 'bg-emerald-50 text-brand-green-dark border border-brand-green-dark/25',
        icon: <CheckCircle2 className="h-3 w-3 shrink-0" />,
        avatarBg: 'bg-brand-green text-white',
        cardBg: 'bg-emerald-50/40 border border-emerald-100 text-ink',
      };
    }
    if (type === 'rejection' || type.includes('reject')) {
      return {
        badgeClass: 'bg-rose-50 text-icon-red border border-icon-red/25',
        icon: <XCircle className="h-3 w-3 shrink-0" />,
        avatarBg: 'bg-danger text-white',
        cardBg: 'bg-rose-50/40 border border-rose-100 text-ink',
      };
    }
    if (type === 'response' || type.includes('dept')) {
      return {
        badgeClass: 'bg-green-50 text-brand-green-dark border border-brand-green-dark/25',
        icon: <FileText className="h-3 w-3 shrink-0" />,
        avatarBg: 'bg-brand-green-dark text-white',
        cardBg: 'bg-green-50/50 border border-green-200/60 text-ink',
      };
    }
    if (type === 'status_change' || type.includes('status')) {
      return {
        badgeClass: 'bg-indigo-50 text-icon-violet border border-icon-violet/25',
        icon: <TrendingUp className="h-3 w-3 shrink-0" />,
        avatarBg: 'bg-indigo-600 text-white',
        cardBg: 'bg-indigo-50/40 border border-indigo-100 text-ink',
      };
    }
    if (type === 'info_request') {
      return {
        badgeClass: 'bg-purple-50 text-icon-violet border border-icon-violet/25',
        icon: <HelpCircle className="h-3 w-3 shrink-0" />,
        avatarBg: 'bg-purple-700 text-white',
        cardBg: 'bg-purple-50/40 border border-purple-100 text-ink',
      };
    }
    if (type === 'assignment') {
      return {
        badgeClass: 'bg-info text-ink border border-info',
        icon: <UserCheck className="h-3 w-3 shrink-0" />,
        avatarBg: 'bg-cyan-700 text-white',
        cardBg: 'bg-info/40 border border-info text-ink',
      };
    }
    if (type === 'escalation') {
      return {
        badgeClass: 'bg-amber text-ink border border-amber',
        icon: <AlertCircle className="h-3 w-3 shrink-0" />,
        avatarBg: 'bg-icon-orange text-white',
        cardBg: 'bg-amber/40 border border-amber text-ink',
      };
    }
    if (type === 'submission') {
      return {
        badgeClass: 'bg-slate-100 text-icon-slate border border-icon-slate/25',
        icon: null,
        avatarBg: 'bg-gray-800 text-white',
        cardBg: 'bg-gray-50 border border-gray-200/80 text-ink',
      };
    }
    // Default public message
    return {
      badgeClass: 'bg-blue-50 text-icon-blue border border-icon-blue/25',
      icon: <Send className="h-3 w-3 shrink-0" />,
      avatarBg: event.authorType === 'officer' ? 'bg-brand-green-dark text-white' : 'bg-gray-800 text-white',
      cardBg: 'bg-gray-50 border border-gray-200 text-ink',
    };
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-line-soft shadow-sm flex flex-col min-h-[500px]">
        <div className="flex items-center justify-between gap-2 px-3 sm:px-6 py-3 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-icon-violet rounded-lg">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-ink inline-block">{tUi("caseDetailPanel.commentsCommunication")}</h3>
              <p className="text-sm text-gray-500">{t('messageCount', { count: visibleMessageCount })}</p>
            </div>
          </div>
          {isLoading && (
            <div className="flex items-center gap-1.5 text-xs text-icon-violet border border-icon-violet/25 font-medium bg-indigo-50 px-2.5 py-1 rounded-full">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>{tUi("caseDetailPanel.updating")}</span>
            </div>
          )}
        </div>

        <div className="p-3 sm:p-6 overflow-y-auto flex-1 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full">
          {error ? (
            <div className="p-6 text-center flex flex-col items-center justify-center gap-3 bg-red-50/50 rounded-xl border border-red-100">
              <AlertCircle className="h-8 w-8 text-danger" />
              <p className="text-sm font-medium text-danger">{error}</p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-red-200 rounded-lg text-xs font-semibold text-danger-ink hover:bg-red-50 transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> {tUi("dashboard.overview.retry")}
                </button>
              )}
            </div>
          ) : isLoading && normalizedEvents.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-400">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              <p className="text-sm font-medium">{tUi("caseDetailPanel.loadingTimelineAndCommunicationThread")}</p>
            </div>
          ) : normalizedEvents.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center justify-center gap-2 text-gray-400">
              <MessageCircle className="h-10 w-10 stroke-1 text-gray-300" />
              <p className="text-sm font-medium text-gray-600">{tUi("caseDetailPanel.noCommunicationActivityRecordedYet")}</p>
              <p className="text-xs text-subtle">{tUi("caseDetailPanel.publicMessagesAndOfficerResponses")}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-6 relative">
              <div className="hidden sm:block absolute left-6 top-8 bottom-8 w-px bg-gray-200 z-0"></div>

              {normalizedEvents.map((event) => {
                const expanded = isMsgExpanded(event.id);
                // A submission's or response's recording is played in the message itself, so it is not also listed as a
                // file chip. Only the recordings filed with this very entry count; audio on any other entry stays a chip.
                const voiceNotes = playsVoiceNotes(event) ? audioAttachments(event.attachments) : [];
                const chipAttachments = (event.attachments ?? []).filter((att) => !voiceNotes.includes(att));
                const styling = getBadgeStyle(event);

                return (
                  <div key={event.id} className="relative z-10 w-full min-w-0">
                    <div
                      className="flex items-center justify-between mb-3 cursor-pointer group w-full min-w-0"
                      onClick={() => toggleMsg(event.id)}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`w-12 h-12 ${styling.avatarBg} rounded-full flex items-center justify-center font-bold shadow-sm shrink-0`}
                        >
                          {event.initials}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                          <span className="font-bold text-ink break-words min-w-0 sm:whitespace-nowrap sm:truncate">
                            {event.authorName}
                          </span>
                          {event.authorRole && event.authorRole !== event.authorName && (
                            <span className="text-xs text-gray-500 font-medium whitespace-nowrap truncate">
                              {event.authorRole}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider flex items-center gap-1 max-w-full sm:whitespace-nowrap sm:shrink-0 ${styling.badgeClass}`}
                          >
                            {styling.icon}
                            <span>{tx(event.typeLabel)}</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 text-[11px] text-gray-500 font-medium shrink-0 ml-2 sm:ml-4">
                        <span className="max-w-[5.5rem] text-right sm:max-w-none sm:whitespace-nowrap">{event.formattedDate}</span>
                        <button
                          type="button"
                          className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                          aria-label={expanded ? tx('Collapse message') : tx('Expand message')}
                        >
                          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div
                      className={`transition-all duration-300 overflow-hidden ${
                        expanded ? 'opacity-100 max-h-[1000px]' : 'opacity-0 max-h-0'
                      }`}
                    >
                      {/* Message card */}
                      {(Boolean(event.body) ||
                        chipAttachments.length > 0 ||
                        voiceNotes.length > 0 ||
                        !(event.fromStatus || event.toStatus || event.action)) && (
                        <div className={`sm:ml-[60px] p-3 sm:p-4 [overflow-wrap:anywhere] rounded-xl rounded-tl-none ${styling.cardBg}`}>
                          {event.actionTaken ? (
                            <div className="space-y-3">
                              <div>
                                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{tUi("caseDetailPanel.actionTaken")}</h4>
                                <p className="text-sm text-ink font-medium leading-relaxed whitespace-pre-wrap">{event.actionTaken}</p>
                              </div>
                              {event.resolutionSummary && (
                                <div>
                                  <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{tUi("caseDetailPanel.resolutionSummary")}</h4>
                                  <p className="text-sm text-ink font-medium leading-relaxed whitespace-pre-wrap">{event.resolutionSummary}</p>
                                </div>
                              )}
                            </div>
                          ) : event.body ? (
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{event.body}</p>
                          ) : chipAttachments.length === 0 && voiceNotes.length === 0 ? (
                            <p className="text-sm italic opacity-70">{tUi("caseDetailPanel.noMessageTextRecordedFor")}</p>
                          ) : null}

                          {/* Inline attachments if present for this timeline event */}
                          {chipAttachments.length > 0 && (
                            <div className={`${event.body ? 'mt-3 pt-2.5 border-t border-gray-200/60' : ''} flex flex-wrap gap-2`}>
                              {chipAttachments.map((att) => (
                                <button
                                  key={att.name || att.id || att.file_name}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const attId = att.name || att.id;
                                    if (attId) {
                                      const viewUrl = `/api/proxy/api/v1/attachments/${encodeURIComponent(attId)}/view`;
                                      window.open(viewUrl, '_blank', 'noopener,noreferrer');
                                    } else if (att.file_url) {
                                      const proxyUrl = att.file_url.startsWith('/api/proxy')
                                        ? att.file_url
                                        : `/api/proxy${att.file_url.startsWith('/') ? '' : '/'}${att.file_url}`;
                                      window.open(proxyUrl, '_blank', 'noopener,noreferrer');
                                    } else if (att.file_name) {
                                      console.warn('Cannot open attachment without URL or ID:', att.file_name);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-700 font-medium transition-colors shadow-2xs group"
                                >
                                  <Paperclip className="h-3 w-3 text-gray-400 group-hover:text-indigo-600" />
                                  <span className="truncate max-w-[200px]">{att.file_name || att.name}</span>
                                  {att.file_size ? (
                                    <span className="text-[10px] text-subtle font-normal">
                                      ({tx('{size} KB', { size: (att.file_size / 1024).toFixed(0) })})
                                    </span>
                                  ) : null}
                                  <SharedEarlierLabel duplicateOf={att.duplicate_of} />
                                </button>
                              ))}
                            </div>
                          )}

                          {/* The submitter's or officer's voice recording, inside the message it came with */}
                          {voiceNotes.map((voice) => (
                            <div key={voice.name || voice.id} className="mt-2.5 pt-2.5 border-t border-gray-200/60">
                              <VoiceNotePlayer attachment={voice} />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Status transition pill outside the card container */}
                      {(event.fromStatus || event.toStatus || event.action) && (
                        <div className="sm:ml-[60px] mt-2.5 flex items-center gap-2 text-xs font-medium text-gray-500 flex-wrap">
                          <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                            <ChevronRight className="h-3 w-3 text-icon-slate" />
                          </div>

                          {event.action && (
                            <span className="px-2 py-0.5 bg-gray-100 border border-gray-200 text-gray-700 font-medium rounded whitespace-nowrap">
                              {tx(event.action)}
                            </span>
                          )}

                          {event.action && (event.fromStatus || event.toStatus) && (
                            <span className="text-subtle mx-0.5">•</span>
                          )}

                          {event.fromStatus && (
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded whitespace-nowrap">
                              {event.fromStatus}
                            </span>
                          )}
                          {event.fromStatus && event.toStatus && <span className="text-subtle">→</span>}
                          {event.toStatus && (
                            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded font-medium whitespace-nowrap">
                              {event.toStatus}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
