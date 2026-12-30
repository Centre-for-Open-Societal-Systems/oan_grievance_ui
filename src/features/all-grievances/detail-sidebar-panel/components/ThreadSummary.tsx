"use client";

import { useMemo } from 'react';
import { Link, FileText, EyeOff, Paperclip, MessageSquare } from 'lucide-react';
import type { GrievanceTimelineData, TimelineEntry, TimelineEventItem } from '../../types';
import { useTranslations } from "next-intl";

interface ThreadSummaryProps {
  canManageCase: boolean;
  timelineData?: GrievanceTimelineData | null;
}

type RawTimelineItem = TimelineEntry | TimelineEventItem;

function getEntryType(item: RawTimelineItem): string {
  if ('entry_type' in item && typeof item.entry_type === 'string') {
    return item.entry_type;
  }
  if ('event_type' in item && typeof item.event_type === 'string') {
    return item.event_type;
  }
  return '';
}

function isInternal(item: RawTimelineItem): boolean {
  return Boolean(item.is_internal);
}

export function ThreadSummary({ canManageCase, timelineData }: ThreadSummaryProps) {
  const tUi = useTranslations();
  const canSeeInternal = canManageCase;

  const counts = useMemo(() => {
    const rawItems: RawTimelineItem[] = timelineData?.timeline || timelineData?.events || [];

    const deptResponses = rawItems.filter((e) => {
      const type = getEntryType(e).toLowerCase();
      return type === 'response' || type.includes('dept');
    }).length;

    const internalNotes = rawItems.filter(isInternal).length;

    const publicMessages = rawItems.filter((e) => {
      const isInt = isInternal(e);
      const type = getEntryType(e).toLowerCase();
      return !isInt && (type === 'message' || type === 'info_response');
    }).length;

    const attachmentsCount =
      timelineData?.attachments?.length ??
      rawItems.filter((e) => getEntryType(e).toLowerCase() === 'attachment').length;

    return {
      deptResponses,
      internalNotes,
      publicMessages,
      attachmentsCount,
    };
  }, [timelineData]);

  return (
    <div className="bg-white rounded-xl border border-line-soft shadow-sm overflow-hidden flex flex-col">
      {/* Header spanning full width */}
      <div className="flex items-center gap-3 p-5 border-b border-gray-200 bg-white">
        <div className="w-6 flex justify-center">
          <Link className="h-6 w-6 text-icon-violet" strokeWidth={2.5} />
        </div>
        <h3 className="text-xl font-bold text-ink-night">{tUi("caseDetailPanel.threadSummary")}</h3>
      </div>

      {/* Content Area */}
      <div className="px-5 py-3 flex flex-col">
        <div className="flex flex-col">
          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex items-center gap-4 text-[16px] text-ink-cool">
              <div className="p-2.5 bg-gold-wash text-icon-gold rounded-xl">
                <FileText className="h-4 w-4" />
              </div>
              {tUi("caseDetailPanel.departmentResponses")}
            </div>
            <span className="px-3 py-1 bg-line-soft text-icon-slate border border-icon-slate/25 text-[15px] font-bold rounded-full">
              {counts.deptResponses}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <div className="flex items-center gap-4 text-[16px] text-ink-cool">
              <div className="p-2.5 bg-blue-50 text-icon-blue rounded-xl">
                <MessageSquare className="h-4 w-4" />
              </div>
              {tUi("caseDetailPanel.publicMessages")}
            </div>
            <span className="px-3 py-1 bg-line-soft text-icon-slate border border-icon-slate/25 text-[15px] font-bold rounded-full">
              {counts.publicMessages}
            </span>
          </div>

          {canSeeInternal && (
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex items-center gap-4 text-[16px] text-ink-cool">
                <div className="p-2.5 bg-gold-wash text-icon-gold rounded-xl">
                  <EyeOff className="h-4 w-4" />
                </div>
                {tUi("caseDetailPanel.internalNotes2")}
              </div>
              <span className="px-3 py-1 bg-line-soft text-icon-slate border border-icon-slate/25 text-[15px] font-bold rounded-full">
                {counts.internalNotes}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-4 text-[16px] text-ink-cool">
              <div className="p-2.5 bg-indigo-50 text-icon-violet rounded-xl">
                <Paperclip className="h-4 w-4" />
              </div>
              {tUi("caseDetailPanel.attachments")}
            </div>
            <span className="px-3 py-1 bg-line-soft text-icon-slate border border-icon-slate/25 text-[14px] font-bold rounded-full">
              {counts.attachmentsCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
