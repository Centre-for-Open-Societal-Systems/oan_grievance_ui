'use client';

import { type ComponentType } from 'react';
import { useTranslations } from 'next-intl';
import { Check, ShieldCheck } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';
import { IndividualFarmerForm } from '@/components/submitter-identity/SI-IndividualFarmerForm';
import { OrganisationSignupForm } from '@/components/submitter-identity/SI-OrganisationSignupForm';
import { WoredaKebeleForm } from '@/components/submitter-identity/SI-WoredaKebeleForm';
import type { SIFormProps } from '@/components/submitter-identity/SI-types';
import { onboardsOrganisationAfterSignIn } from '@/components/submitter-identity/fields';

// Deliberately no entry for `development_agent`: an agent files for other
// people and enters *their* details when filing each grievance, so registration
// asks for nothing about the agent (see `submitsOnBehalfOfOthers`). Without a
// form here the ID-consent box below isn't shown either — there is no national
// ID being collected to consent to.
//
// `ngo` / `cooperative` are asked only for their representative's Fayda ID, which
// registration sends with the type. The organisation's own details (name,
// registration number, authorised representative, address, contacts) come on the
// onboarding screen shown at first sign-in (see `onboardsOrganisationAfterSignIn`).
const SUBMITTER_TYPE_FORMS: Record<string, ComponentType<SIFormProps>> = {
  individual: IndividualFarmerForm,
  cooperative: OrganisationSignupForm,
  ngo: OrganisationSignupForm,
  woreda_kebele: WoredaKebeleForm,
};

export interface ProfileStepProps {
  submitterType: string;
  identityValues: Record<string, string>;
  setIdentityValue: (key: string, value: string) => void;
  hiddenFields: string[];
  /** Inline validation messages by identity-form field key. */
  errors: Record<string, string>;
  /** Called with a field's key when it loses focus, so the form can validate it. */
  onFieldBlur: (key: string) => void;
  consentChecked: boolean;
  onConsentChange: (checked: boolean) => void;
  /** True while the account is being created — this step's Continue is what creates it. */
  isSubmitting: boolean;
  /** The backend's reason for refusing the sign-up, when it is about this step's fields (e.g. a duplicate Fayda ID). */
  submitError?: string | null;
  onBack: () => void;
  onSubmit: () => void;
}

/**
 * Step 2 of registration — submitter identity, including the consent
 * gate for collecting a national ID number. The ID asked for here (Fayda ID
 * or a per-type variant) is government identity data, so continuing past
 * this step requires an explicit checked box, not just filling the fields.
 *
 * `consentChecked` is owned by the parent (RegisterForm), not local state
 * here — so that switching submitter type can reset it alongside
 * identityValues. Consent given for one national-ID field must not silently
 * carry over to a different one after a mid-step type change.
 */
export function ProfileStep({
  submitterType,
  identityValues,
  setIdentityValue,
  hiddenFields,
  errors,
  onFieldBlur,
  consentChecked,
  onConsentChange,
  isSubmitting,
  submitError,
  onBack,
  onSubmit,
}: ProfileStepProps) {
  const tUi = useTranslations();
  const IdentityForm = SUBMITTER_TYPE_FORMS[submitterType];
  const collectsNationalId = Boolean(IdentityForm);
  const t = useTranslations('register.profile');

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-2xl font-bold text-ink">{t('title')}</h3>
        <p className="text-gray-500 font-medium">{t('subtitle')}</p>
      </div>

      {IdentityForm && (
        <IdentityForm
          values={identityValues}
          setValue={setIdentityValue}
          hiddenFields={hiddenFields}
          errors={errors}
          onFieldBlur={onFieldBlur}
        />
      )}

      {onboardsOrganisationAfterSignIn(submitterType) && (
        <p className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 text-[13px] text-blue-800 leading-relaxed">
          {t('organisationNotice')}
        </p>
      )}

      {collectsNationalId && (
        <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-3">
            <p className="text-[13px] text-blue-800 leading-relaxed">{t('consentNotice')}</p>
            <label className="flex items-start gap-2.5 cursor-pointer group">
              <div className="relative mt-0.5 flex-shrink-0">
                <div
                  className={`w-5 h-5 rounded flex items-center justify-center transition-all duration-300 ${consentChecked
                    ? 'bg-brand-green border-2 border-brand-green'
                    : 'border-2 border-gray-300 bg-white group-hover:border-brand-green'
                    }`}
                >
                  <Check
                    className={`w-3.5 h-3.5 text-white transition-all duration-300 ${consentChecked ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                    strokeWidth={4}
                  />
                </div>
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => onConsentChange(e.target.checked)}
                  className="sr-only"
                  aria-label={t('consentCheckboxLabel')}
                />
              </div>
              <span className="text-[13px] font-medium text-gray-700 leading-relaxed select-none">
                {t('consentCheckboxLabel')}
              </span>
            </label>
          </div>
        </div>
      )}

      {submitError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-danger-ink">
          {submitError}
        </p>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="text-gray-600 hover:text-ink disabled:opacity-50 py-3 px-2 font-semibold text-[15px] transition-colors"
        >
          {tUi("organisation.actions.back")}
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={(collectsNationalId && !consentChecked) || isSubmitting}
          className="bg-brand-green hover:bg-brand-green-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 px-6 rounded-2xl font-extrabold text-[15px] transition-all transform active:scale-[0.98] shadow-sm flex items-center justify-center min-w-[120px]"
        >
          {isSubmitting ? <Spinner size="sm" /> : t('continue')}
        </button>
      </div>
    </div>
  );
}
