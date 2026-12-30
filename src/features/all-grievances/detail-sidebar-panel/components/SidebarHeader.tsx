"use client";

import { X, Maximize, Minimize, ShieldAlert, Flame } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ExportMenu } from './ExportMenu';
import { audioAttachments } from './VoiceNotePlayer';
import { deriveTitle } from '../../utils/mapGrievance';
import { statusBadgeClass } from '../../utils/statusStyles';
import type { Grievance, GrievanceTimelineData } from '../../types';
import { useText } from '@/i18n/useText';

interface SidebarHeaderProps {
  ticketNumber: string;
  timelineData?: GrievanceTimelineData | null;
  grievance?: Grievance | null;
  onClose: () => void;
  /** Whether the viewer holds the export permission; the backend re-checks. */
  canExport?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function SidebarHeader({ ticketNumber, timelineData, grievance, onClose, canExport = false, isFullscreen, onToggleFullscreen }: SidebarHeaderProps) {
  const tx = useText();
  const tUi = useTranslations();
  const t = useTranslations('grievanceList');
  const displayTicket =
    timelineData?.ticket_number_display ||
    timelineData?.ticket_number ||
    grievance?.ticketId ||
    ticketNumber;

  const status =
    timelineData?.status ||
    timelineData?.current_status ||
    grievance?.status ||
    'Submitted';

  const isEscalated =
    timelineData?.escalated !== undefined
      ? Boolean(timelineData.escalated)
      : Boolean(grievance?.escalated);

  // Staff-only classification: the timeline carries it once loaded; the list row covers the wait.
  const isSensitive = timelineData?.is_sensitive !== undefined ? Boolean(timelineData.is_sensitive) : Boolean(grievance?.isSensitive);
  const isUrgent = timelineData?.handling_class !== undefined
    ? timelineData.handling_class === 'Urgent'
    : Boolean(grievance?.isUrgent);

  // A recording on the case marks it as a voice grievance; the list title (same
  // rule, from the channel) is used when the timeline hasn't loaded yet.
  const hasRecording = [timelineData?.attachments, ...(timelineData?.events ?? []).map((e) => e.attachments)].some(
    (list) => audioAttachments(list).length > 0,
  );
  const description = timelineData?.summary?.description ?? timelineData?.description;
  const title =
    (timelineData
      ? deriveTitle(description, { isVoice: hasRecording, ticket: displayTicket })
      : undefined) ||
    grievance?.title ||
    'Grievance Case';

  return (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-start sm:justify-between pl-4 sm:pl-8 pr-3 sm:pr-6 py-3 sm:py-5 bg-white border-b border-gray-200">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="whitespace-nowrap text-sm font-semibold text-gray-500 uppercase tracking-wider">
            {displayTicket}
          </span>
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold leading-tight ${statusBadgeClass(status)}`}>
            {tx(status)}
          </span>
          {isEscalated && status.trim().toLowerCase() !== 'escalated' && (
            <span className="px-2.5 py-1 bg-amber text-ink border border-amber text-xs font-bold rounded-full">
              {tUi("dashboard.overview.kpi.escalated")}
            </span>
          )}
          {isSensitive && (
            <span className="inline-flex items-center gap-1 rounded-full border border-icon-red/25 bg-rose-50 px-2.5 py-1 text-xs font-bold text-icon-red">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t('sensitiveChip')}
            </span>
          )}
          {isUrgent && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber bg-amber px-2.5 py-1 text-xs font-bold text-ink">
              <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t('urgentChip')}
            </span>
          )}
        </div>
        <h2 className="text-lg sm:text-2xl break-words font-bold text-ink leading-tight line-clamp-2">{title}</h2>
      </div>
      <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
        {canExport && <ExportMenu ticketNumber={ticketNumber || displayTicket} />}
        {onToggleFullscreen && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-all duration-300 active:scale-95 group focus:outline-none focus:ring-2 focus:ring-gray-300/50"
            title={isFullscreen ? tx('Minimize') : tx('Full Screen')}
          >
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="p-2 text-subtle hover:text-danger-ink hover:bg-red-50 rounded-full transition-all duration-300 hover:rotate-90 hover:scale-110 active:scale-95 group focus:outline-none focus:ring-2 focus:ring-danger/30"
          title={tUi("common.close")}
        >
          <X className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
