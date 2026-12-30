import type { ReactNode } from "react";
import { SCAN_STATUS, type AttachmentRow } from "@/lib/attachments";
import { useTranslations } from "next-intl";

/** Shared by `AttachmentsList` and `DocumentViewerPopup` so the two can't drift on what "2.4 MB" means. */
export function formatAttachmentSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function scanStatusBadge(row: Pick<AttachmentRow, "scan_status">): ReactNode {
  return <ScanStatusBadge status={row.scan_status} />;
}

function ScanStatusBadge({ status }: { status: AttachmentRow["scan_status"] }) {
  const tUi = useTranslations();
  if (status === SCAN_STATUS.CLEAN) {
    return <span className="text-[11px] font-semibold text-brand-green-dark border border-brand-green-dark/25 bg-green-50 px-2 py-0.5 rounded-full">{tUi("caseDetailPanel.clean")}</span>;
  }
  if (status === SCAN_STATUS.INFECTED) {
    return <span className="text-[11px] font-semibold text-icon-red border border-icon-red/25 bg-red-50 px-2 py-0.5 rounded-full">{tUi("caseDetailPanel.infected")}</span>;
  }
  if (status === SCAN_STATUS.FAILED) {
    return <span className="text-[11px] font-semibold text-icon-red border border-icon-red/25 bg-red-50 px-2 py-0.5 rounded-full">{tUi("caseDetailPanel.scanFailed")}</span>;
  }
  return <span className="text-[11px] font-semibold text-ink bg-amber px-2 py-0.5 rounded-full">{tUi("caseDetailPanel.scanning")}</span>;
}

/** Marks a file whose content was already attached to the case: the service sends `duplicate_of`. */
export function SharedEarlierLabel({ duplicateOf }: { duplicateOf?: string | null }): ReactNode {
  const tUi = useTranslations();
  if (!duplicateOf) return null;
  return <span className="text-[11px] font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap">{tUi("caseDetailPanel.sharedEarlier")}</span>;
}

/**
 * `fetchAttachmentBlobUrl` always 401s right now — a documented backend gap
 * (see its own doc comment in `@/lib/attachments`): `file_url` points at
 * Frappe's `/private/files/*`, which this app's JWT auth can't reach. Preview
 * and download both need those bytes, so both stay disabled with this same
 * reason until a backend fix (a whitelisted streaming endpoint) lands. One
 * exported string so `AttachmentsList` and `DocumentViewerPopup` show
 * identical wording rather than two guesses at the same explanation.
 */
export const ATTACHMENT_BYTES_UNAVAILABLE_REASON =
  "Not available yet — a backend gap blocks file downloads through this app's login for now.";

/**
 * Flip this once `fetchAttachmentBlobUrl`'s 401 gap is actually fixed
 * server-side — a single point to re-enable Download, rather than deleting/
 * re-adding the disabled prop by hand. `DocumentViewerPopup`'s download
 * handler is already wired to the real API calls behind this flag, so
 * flipping it is the only change needed.
 */
export const ATTACHMENT_DOWNLOAD_DISABLED = true;
