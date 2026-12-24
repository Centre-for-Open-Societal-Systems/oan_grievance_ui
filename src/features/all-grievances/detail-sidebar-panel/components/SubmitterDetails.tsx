"use client";

import { User, Tag, Info, MapPin, Building, Radio, Calendar, Phone, Mail } from 'lucide-react';
import type { Grievance, GrievanceTimelineData } from '../../types';
import { getInitials } from '../../utils/mapGrievance';
import { useTranslations } from "next-intl";
import { useText } from '@/i18n/useText';

interface SubmitterDetailsProps {
  grievance: Grievance;
  timelineData?: GrievanceTimelineData | null;
}

export function SubmitterDetails({ grievance, timelineData }: SubmitterDetailsProps) {
  const tx = useText();
  const tUi = useTranslations();
  const isAnonymous =
    timelineData?.submitter?.is_anonymous !== undefined
      ? Boolean(timelineData.submitter.is_anonymous)
      : grievance.isAnonymous;
  const submitterName =
    (isAnonymous
      ? 'Anonymous Submitter'
      : timelineData?.submitter?.name || grievance.submitterName) || 'Anonymous Submitter';

  const submitterType =
    (isAnonymous
      ? 'Anonymous'
      : timelineData?.submitter?.submitter_type || grievance.submitterType) || 'Individual';

  const category = timelineData?.summary?.service_category || grievance.category || 'General';
  const grievanceType =
    timelineData?.summary?.grievance_type_name ||
    timelineData?.summary?.grievance_type ||
    grievance.type ||
    'General Inquiry';
  const hierarchy =
    timelineData?.summary?.administrative_hierarchy ||
    timelineData?.administrative_hierarchy;
  const hierarchyLocation = hierarchy
    ? [hierarchy.woreda, hierarchy.region].filter(Boolean).join(' / ') ||
      hierarchy.woreda ||
      hierarchy.region ||
      (hierarchy.kebele && hierarchy.zone ? `${hierarchy.kebele} / ${hierarchy.zone}` : null) ||
      hierarchy.kebele ||
      null
    : null;
  const location =
    hierarchyLocation ||
    timelineData?.summary?.location ||
    timelineData?.location ||
    timelineData?.summary?.administrative_area ||
    grievance.location ||
    'N/A';
  const unit =
    timelineData?.summary?.administrative_unit ||
    hierarchy?.kebele ||
    grievance.administrativeUnit ||
    'N/A';
  const channel = timelineData?.summary?.submission_channel || grievance.submissionChannel || 'Web Portal';
  const submittedAt = grievance.submittedAt || 'N/A';
  const initials = getInitials(submitterName);

  const contactMobile =
    timelineData?.submitter?.contact_mobile || grievance.contactMobile;
  const contactEmail = timelineData?.submitter?.contact_email || grievance.contactEmail;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
      {/* Header spanning full width */}
      <div className="flex items-center gap-3 p-5 border-b border-gray-200 bg-white">
        <div className="w-6 flex justify-center">
          <User className="h-6 w-6 text-indigo-700 fill-indigo-700" />
        </div>
        <h3 className="text-md font-bold text-gray-900">{tUi("caseDetailPanel.submitterDetails")}</h3>
      </div>

      {/* Content Area */}
      <div className="p-5 flex flex-col">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 shadow-sm border border-gray-100 ring-2 ring-gray-100 flex items-center justify-center bg-gray-800 text-white font-bold text-lg">
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-gray-900 text-lg tracking-tight truncate">{submitterName === 'Anonymous Submitter' ? tx(submitterName) : submitterName}</span>
            <span className="text-xs text-gray-500 mb-1 truncate">{tx(submitterType)}</span>
            <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider w-max truncate">
              {timelineData?.ticket_number_display || timelineData?.ticket_number || grievance.ticketId}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {!isAnonymous && contactMobile && (
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>{tUi("organisation.fields.phone.label")}</span>
              </div>
              <div className="text-[14px] font-semibold text-gray-900 ms-5">{contactMobile}</div>
            </div>
          )}

          {!isAnonymous && contactEmail && (
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span>{tUi("common.email")}</span>
              </div>
              <div className="text-[14px] font-semibold text-gray-900 ms-5">{contactEmail}</div>
            </div>
          )}

          <div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 shrink-0" />
              <span>{tUi("reviewPopups.category")}</span>
            </div>
            <div className="text-[14px] font-semibold text-gray-900 ms-5">{tx(category)}</div>
          </div>

          <div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span>{tUi("caseDetailPanel.type")}</span>
            </div>
            <div className="text-[14px] font-semibold text-gray-900 ms-5">{tx(grievanceType)}</div>
          </div>

          <div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>{tUi("grievanceList.colLocation")}</span>
            </div>
            <div className="text-[14px] font-semibold text-gray-900 ms-5">{location}</div>
          </div>

          {unit !== 'N/A' && (
            <div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Building className="h-3.5 w-3.5 shrink-0" />
                <span>{tUi("caseDetailPanel.unitKebele")}</span>
              </div>
              <div className="text-[14px] font-semibold text-gray-900 ms-5">{unit}</div>
            </div>
          )}

          <div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 shrink-0" />
              <span>{tUi("common.channel")}</span>
            </div>
            <div className="text-[14px] font-semibold text-gray-900 ms-5">{tx(channel)}</div>
          </div>

          <div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>{tUi("dashboard.overview.submitted")}</span>
            </div>
            <div className="text-[14px] font-semibold text-gray-900 ms-5">{submittedAt}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
