import { FileText, KeyRound, List, Plus } from "lucide-react";
import { dateLocale } from '@/i18n/dateLocale';
import { useTranslations } from "next-intl";
import Link from "next/link";
import type { SubmitGrievanceResult } from "../api/submitGrievanceApi";
import { GuestLinkToast } from "./GuestLinkToast";
import { useText } from '@/i18n/useText';

interface GrievanceSubmittedCardProps {
  /** What the backend returned for the case just filed. */
  result: SubmitGrievanceResult;
  onReset?: () => void;
  ticketNumber?: string | null;
}

/**
 * The backend's `sla_due_date` is a naive "YYYY-MM-DD HH:MM:SS" string. Only
 * the date is shown: the time would need a time zone this response doesn't
 * carry, and a wrong hour is worse than none.
 */
export function formatSlaDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value.replace(" ", "T"));
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(dateLocale("en-GB"), {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function GrievanceSubmittedCard({
  result,
  onReset,
  ticketNumber: propsTicketNumber,
}: GrievanceSubmittedCardProps) {
  const tx = useText();
  const t = useTranslations("submitGrievance.submitted");
  const tRoot = useTranslations();
  const ticketNumber = result.ticket_number || propsTicketNumber || "";
  const respondBy = formatSlaDate(result.sla_due_date);
  const similar = result.possible_duplicates ?? [];
  return (
    <div
      className="bg-white rounded-xl shadow-sm flex flex-col overflow-hidden border border-line-soft hover:-translate-y-1 hover:shadow-lg transition-all duration-300 animate-slide-up"
      style={{ minHeight: "calc(100vh - 140px)" }}
    >
      {/* Top Header */}
      <div className="p-6 pb-4 border-b border-gray-200 flex items-start gap-4 bg-white z-10">
        <div className="w-12 h-12 rounded-xl bg-brand-green-flag/10 flex items-center justify-center border border-brand-green-flag/20 flex-shrink-0">
          <FileText className="w-6 h-6 text-brand-green-dark" />
        </div>
        <div>
          <h3 className="text-[17px] font-bold text-ink">
            {t("title")}
          </h3>
          <p className="text-sm text-gray-500 mt-0">{t("registered")}</p>
        </div>
      </div>

      {/* Centered Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center pb-12">
        {/* Animated Checkmark Circle */}
        <div className="mb-8 relative flex items-center justify-center">
          {/* Ping effect behind */}
          <div className="absolute inset-0 bg-green-300 rounded-full animate-ping-soft opacity-30"></div>
          {/* Main circle */}
          <div className="relative w-20 h-20 bg-brand-border-soft rounded-full flex items-center justify-center shadow-sm z-10 animate-pop">
            {/* Custom SVG Checkmark for drawing animation */}
            <svg
              className="w-10 h-10 text-brand-green"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path className="animate-check" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <h2 className="text-[24px] font-bold text-ink mb-3 animate-slide-up delay-200">
          {t("title")}
        </h2>
        <p className="text-gray-500 max-w-[340px] mb-8 text-[15px] leading-relaxed animate-slide-up delay-300">
          {result.duplicate_submission
            ? t("alreadySubmitted")
            : t("registered")}
        </p>

        {/* Ticket Number Box */}
        <div className="bg-surface-slate rounded-xl p-5 mb-5 min-w-[340px] border border-gray-100 animate-slide-up delay-400 shadow-inner">
          <p className="text-[11px] font-semibold text-subtle tracking-widest mb-1.5 uppercase">
            {t("ticketNumber")}
          </p>
          <p className="text-2xl font-bold text-ink tracking-wide">
            {ticketNumber}
          </p>
        </div>

        {result.status_pin && (
          <div
            role="status"
            className="mb-5 min-w-[340px] max-w-[420px] rounded-xl border border-rose-200 bg-rose-50 p-5 text-center animate-slide-up delay-400"
          >
            <p className="mb-1.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-danger">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              {t("statusPin")}
            </p>
            <p className="text-2xl font-bold tracking-[0.3em] text-ink">
              {result.status_pin}
            </p>
            <p className="mt-2 text-xs text-danger">
              {t("pinNote")}
            </p>
          </div>
        )}

        {(result.status || respondBy) && (
          <dl className="mb-5 grid gap-x-8 gap-y-1 text-sm text-gray-600 animate-slide-up delay-400 sm:grid-cols-[auto_auto]">
            {result.status && (
              <>
                <dt className="font-semibold text-gray-500">{tRoot("organisation.status.details.status")}</dt>
                <dd className="text-left font-medium text-ink">
                  {tx(result.status)}
                </dd>
              </>
            )}
            {respondBy && (
              <>
                <dt className="font-semibold text-gray-500">
                  {t("expectedBy")}
                </dt>
                <dd className="text-left font-medium text-ink">
                  {respondBy}
                </dd>
              </>
            )}
          </dl>
        )}

        {similar.length > 0 && (
          <p
            role="status"
            className="mb-5 max-w-[420px] rounded-lg border border-amber bg-amber px-4 py-3 text-left text-sm text-ink animate-slide-up delay-400"
          >
            {t("similar", { count: similar.length, tickets: similar.join(", ") })}
          </p>
        )}

        <p className="text-sm text-subtle font-medium animate-slide-up delay-500 mb-10">
          {t("keepNumber")}
        </p>

        <Link
          href="/all-grievances"
          className="mt-4 flex items-center gap-2 text-[15px] font-semibold text-brand-green-bright hover:underline animate-slide-up delay-500"
        >
          <List className="w-4 h-4" />
          {t("viewMine")}
        </Link>

        <button
          onClick={onReset}
          className="mt-4 flex items-center gap-2 px-6 py-3 bg-brand-green text-white rounded-lg text-[15px] font-bold hover:bg-brand-green-dark transition-all duration-200 shadow-[0_4px_12px_color-mix(in_srgb,var(--color-brand-green)_30%,transparent)] hover:shadow-[0_6px_16px_color-mix(in_srgb,var(--color-brand-green)_40%,transparent)] animate-slide-up delay-500 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-brand-green/50"
        >
          <Plus className="w-5 h-5" />
          {t("submitAnother")}
        </button>
      </div>
      {/* TEMPORARY (STG-518): only while SMS and email are not delivering the link and PIN. */}
      {result.guest_access ? (
        <GuestLinkToast link={result.guest_access.link} pin={result.guest_access.pin} />
      ) : null}
    </div>
  );
}
