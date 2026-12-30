import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FileText, ChevronDown, Pencil, Archive, RotateCcw } from 'lucide-react';
import { splitResponseParts } from '@/lib/responseBody';
import type { ResponseTemplate } from './types';
import { useText } from '@/i18n/useText';

interface ResponseTemplateRowProps {
    template: ResponseTemplate;
    isLast?: boolean;
    isBusy?: boolean;
    /** False hides Edit/Retire/Reactivate — for a read-only role (Review Officer) the backend refuses the write anyway. */
    canManage?: boolean;
    onEdit: (template: ResponseTemplate) => void;
    onRetire: (template: ResponseTemplate) => void;
    onReactivate: (template: ResponseTemplate) => void;
}

const getStatusStyles = (action: string) => {
    switch (action) {
        case 'Resolve':
            return 'bg-brand-tint text-brand-green-dark border-brand-green-dark/25';
        case 'Partially Resolve':
            return 'bg-brand-tint text-brand-green-dark border-brand-green-dark/25';
        case 'Submit Response':
            return 'bg-tag-blue-soft-wash text-tag-blue-soft-ink border-tag-blue-soft-line';
        case 'Request More Info':
            return 'bg-amber text-ink border-amber';
        case 'Refer Onward':
            return 'bg-tag-purple-wash text-tag-violet-ink border-tag-violet-line';
        case 'Reject':
            return 'bg-danger-wash text-icon-red border-icon-red/25';
        default:
            return 'bg-gray-100 text-icon-slate border-icon-slate/25';
    }
};

export function ResponseTemplateRow({
    template,
    isLast,
    isBusy = false,
    canManage = true,
    onEdit,
    onRetire,
    onReactivate,
}: ResponseTemplateRowProps) {
  const tx = useText();
    const t = useTranslations('admin.responseTemplates');
    const [isExpanded, setIsExpanded] = useState(false);
    // A template not written in two parts shows its whole body as the summary.
    const parts = template.reason_parts
        ? {
            action_taken: template.reason_parts.action_taken ?? '',
            resolution_summary: template.reason_parts.resolution_summary ?? template.body,
        }
        : splitResponseParts(template.body);
    const panelId = `template-${template.template}-details`;

    return (
        <div className={`bg-white rounded-xl overflow-hidden border border-gray-200 shadow-card hover:shadow-lg transition-all duration-300 ${template.is_active ? '' : 'opacity-70'} ${!isLast ? 'mb-4' : ''}`}>
            {/* Header Row */}
            <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                className="w-full p-3 sm:p-5 gap-2 flex flex-wrap sm:flex-nowrap items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-green"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-brand-green-flag/10 border border-brand-green-flag/20 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-brand-green-dark" aria-hidden="true" />
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[13px] font-medium text-gray-500 whitespace-nowrap">{template.template}</span>
                            <span className="w-full sm:w-auto text-[14px] font-semibold text-ink break-words sm:truncate">{template.title}</span>
                        </div>
                        <div className="text-[13px] text-gray-500">
                            {template.service_category || t('allCategories')}
                        </div>
                    </div>
                </div>

                <div className="flex w-full sm:w-auto items-center justify-end gap-2 sm:gap-4 sm:shrink-0 pl-[52px] sm:pl-0">
                    {!template.is_active && (
                        <span className="px-2.5 py-1 rounded-full text-[12px] font-semibold border bg-gray-100 text-icon-slate border-icon-slate/25">
                            {t('retired')}
                        </span>
                    )}
                    <span className={`px-2.5 py-1 rounded-full text-[12px] font-semibold border mr-auto sm:mr-0 ${getStatusStyles(template.action)}`}>
                        {tx(template.action)}
                    </span>
                    <div className="flex flex-col justify-center">
                        <span className="text-[11px] text-muted-violet font-medium leading-none mb-1">{t('used')}</span>
                        <span className="text-[14px] text-black-soft font-semibold text-center leading-none">{template.usage_count}×</span>
                    </div>
                    <span className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500">
                        <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </span>
                </div>
            </button>

            {isExpanded && (
                <div id={panelId} className="border-t border-gray-100 bg-white">
                    <div className="p-4 sm:p-6 sm:px-8 bg-surface-muted/30 border-t border-gray-200">
                        <div className="mb-6">
                            <h4 className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1">{t('actionTaken')}</h4>
                            <p className="text-[14px] text-ink leading-relaxed whitespace-pre-wrap">
                                {parts.action_taken || '—'}
                            </p>
                        </div>

                        <div>
                            <h4 className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1">{t('resolutionSummary')}</h4>
                            <p className="text-[14px] text-ink leading-relaxed whitespace-pre-wrap">
                                {parts.resolution_summary}
                            </p>
                        </div>
                    </div>

                    <div className="bg-white border-t border-gray-200 px-4 sm:px-8 py-4 rounded-b-xl">
                        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
                            <span className="text-[12px] text-gray-600 font-medium mr-auto">
                                {t('usedTimes', { count: template.usage_count })}
                            </span>

                            {canManage && (
                                <>
                                    {template.is_active ? (
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => onRetire(template)}
                                            className="px-5 py-3 border border-red-200 rounded-lg text-[14px] font-medium text-danger-ink hover:bg-red-50 flex items-center gap-2 transition-colors disabled:opacity-50"
                                        >
                                            <Archive className="w-4 h-4" aria-hidden="true" />
                                            {t('retire')}
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => onReactivate(template)}
                                            className="px-5 py-3 border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors disabled:opacity-50"
                                        >
                                            <RotateCcw className="w-4 h-4" aria-hidden="true" />
                                            {t('reactivate')}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => onEdit(template)}
                                        className="px-5 py-3 bg-brand-green text-white rounded-lg text-[14px] font-bold hover:bg-brand-green-hover flex items-center gap-2 transition-colors disabled:opacity-50"
                                    >
                                        <Pencil className="w-4 h-4" aria-hidden="true" />
                                        {t('edit')}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
