"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { FileEdit, Info, ArrowRight } from "lucide-react";
import { errorIdFor, FieldError } from "@/components/ui/FieldError";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchSubmitterOptionsThunk, selectSubmitterTypeOptions, selectSubmissionChannelOptions } from "@/features/metadata";
import { AnimatedSelect } from "@/components/submitter-identity/SI-Dropdown";
import { IndividualFarmerForm } from "@/components/submitter-identity/SI-IndividualFarmerForm";
import { CooperativeFPOForm } from "@/components/submitter-identity/SI-CooperativeFPOForm";
import { NGOForm } from "@/components/submitter-identity/SI-NGOForm";
import { WoredaKebeleForm } from "@/components/submitter-identity/SI-WoredaKebeleForm";
import { DevelopmentAgentForm } from "@/components/submitter-identity/SI-DevelopmentAgentForm";
import { FarmerLookup } from "./FarmerLookup";
import type { FarmerAreas } from "../matchFarmerAreas";
import { useIdentityErrors } from "@/components/submitter-identity/useIdentityErrors";
import { DEFAULT_SUBMISSION_CHANNEL } from "@/lib/validation/registerSubmitter";
import { SI_FIELDS_BY_TYPE } from "@/components/submitter-identity/fields";

interface SubmitterIdentityCardProps {
  onNext?: () => void;
  submitterType: string;
  setSubmitterType: (value: string) => void;
  submissionChannel: string;
  setSubmissionChannel: (value: string) => void;
  identityValues: Record<string, string>;
  setIdentityValue: (key: string, value: string) => void;
  /** The account's type is fixed (a registered NGO / FPO files as itself), so the dropdown is shown but not editable. */
  submitterTypeLocked?: boolean;
  /** An individual farmer files through the web portal, so the channel is shown but not editable. */
  isSubmissionChannelLocked?: boolean;
  /** Field keys the identity provider owns for this account: shown, not editable. */
  readOnlyFields?: string[];
  /** The account's own submitter type and channel names (from /auth/me), shown while the options list is unavailable. */
  profileSubmitterType?: string;
  profileSubmissionChannel?: string;
  /** Called with the areas a looked-up farmer's registry location matched. */
  onFarmerAreas?: (areas: FarmerAreas) => void;
}

/**
 * `options`, or a single option for the current `value` named `label` when the
 * list is empty (not loaded yet, or the request failed). Without it a value the
 * account already has — its submitter type and channel from /auth/me — shows as
 * a blank dropdown, because the dropdown can only display a value by finding its
 * option. Once the real list arrives it replaces this.
 */
function withProfileFallback(
  options: Array<{ value: string; label: string }>,
  value: string,
  label: string | undefined
): Array<{ value: string; label: string }> {
  if (options.length > 0 || !value || !label) return options;
  return [{ value, label }];
}

export function SubmitterIdentityCard({
  onNext,
  submitterType,
  setSubmitterType,
  submissionChannel,
  setSubmissionChannel,
  identityValues,
  setIdentityValue,
  submitterTypeLocked = false,
  isSubmissionChannelLocked = false,
  readOnlyFields,
  profileSubmitterType,
  profileSubmissionChannel,
  onFarmerAreas,
}: SubmitterIdentityCardProps) {
  const dispatch = useAppDispatch();
  const dynamicSubmitterTypes = useAppSelector(selectSubmitterTypeOptions);
  const dynamicSubmissionChannels = useAppSelector(selectSubmissionChannelOptions);
  const submitterStatus = useAppSelector((state) => state.metadata.submitterOptionsStatus);

  useEffect(() => {
    if (submitterStatus === "idle") {
      void dispatch(fetchSubmitterOptionsThunk());
    }
  }, [dispatch, submitterStatus]);

  // A request that failed earlier (a cold dev server, a dropped connection) is
  // not retried by the effect above, which only starts a first load — so opening
  // this step tries again once, rather than leaving the failure in place.
  useEffect(() => {
    if (submitterStatus === "failed") {
      void dispatch(fetchSubmitterOptionsThunk());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const submitterTypeOptions = withProfileFallback(dynamicSubmitterTypes, submitterType, profileSubmitterType);
  const submissionChannelOptions = withProfileFallback(
    dynamicSubmissionChannels,
    submissionChannel,
    profileSubmissionChannel || DEFAULT_SUBMISSION_CHANNEL
  );

  const t = useTranslations("submitGrievance.identityStep");

  const tRoot = useTranslations();
  const tWizard = useTranslations("submitGrievance.wizard");

  // The channel list is empty either because the request failed or because it
  // succeeded with nothing in it — both leave a required field with nothing to
  // pick, so both say so (and offer a retry) instead of showing an empty menu.
  const channelOptionsUnavailable =
    dynamicSubmissionChannels.length === 0 && (submitterStatus === "failed" || submitterStatus === "succeeded");

  // Inline errors: the two dropdowns ("submitterType", "submissionChannel")
  // and the identity form's own fields share one set of messages, so the same
  // rules apply the same way here as on the register profile step.
  // A field the submitter cannot edit (an individual farmer's own details, or what the identity provider
  // supplied) is never required or checked: there is nothing they could do about it.
  const identity = useIdentityErrors({
    submitterType,
    values: identityValues,
    hiddenFields: readOnlyFields,
    requiredMessage: t("fieldRequired"),
  });

  // Nothing on the form is marked required when the submitter cannot edit any of it (an individual farmer).
  const nothingToFill =
    submitterTypeLocked &&
    isSubmissionChannelLocked &&
    (SI_FIELDS_BY_TYPE[submitterType] ?? []).every((field) => !field.required || readOnlyFields?.includes(field.key));

  const handleSubmitterTypeChange = (value: string) => {
    setSubmitterType(value);
    // The previous type's fields are gone, so their messages are too.
    identity.clear();
  };

  const handleChannelChange = (value: string) => {
    setSubmissionChannel(value);
    identity.setError("submissionChannel", null);
  };

  const handleIdentityValue = (key: string, value: string) => {
    setIdentityValue(key, value);
    identity.revalidateIfShowing(key, value);
    // The phone country isn't a validated field itself, but it changes what
    // "valid" means for phoneNumber (see validateLocalPhone) — re-check a
    // phoneNumber error already showing against the newly selected country.
    if (key === "phoneCode" && identity.errors.phoneNumber) {
      identity.validateField("phoneNumber", { ...identityValues, phoneCode: value });
    }
  };

  const handleNext = () => {
    const valid = identity.validateAll([
      {
        key: "submitterType",
        id: "submitter-type",
        message: submitterType || submitterTypeLocked ? null : t("fieldRequired"),
      },
      {
        key: "submissionChannel",
        id: "submission-channel",
        message: submissionChannel || isSubmissionChannelLocked ? null : t("fieldRequired"),
      },
    ]);
    if (valid) onNext?.();
  };

  // What each identity form needs to show and update its inline errors.
  const identityForm = {
    values: identityValues,
    setValue: handleIdentityValue,
    errors: identity.errors,
    readOnlyFields,
    onFieldBlur: (key: string) => identity.validateField(key),
  };

  return (
    <div className="bg-white rounded-xl border border-line-soft rounded-xl shadow-card hover:-translate-y-1 hover:shadow-lg transition-all duration-300 ">
      {/* Card Header */}
      <div className="p-6 pb-4 border-b border-gray-200 flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-green-flag/10 flex items-center justify-center border border-brand-green-flag/20 flex-shrink-0">
            <FileEdit className="w-6 h-6 text-brand-green-dark" />
          </div>
          <div>
            <h3 className="text-[17px] font-bold text-ink">{t("title")}</h3>
            <p className="text-sm text-gray-500 mt-0">{tWizard("subtitle")}</p>
          </div>
        </div>
        <div className="flex-shrink-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-brand-green-dark border border-brand-green-dark/25">
            {tWizard("stepOf", { step: 1, total: 3 })}
          </span>
        </div>
      </div>

      {/* Card Body - Form Fields */}
      <div className="p-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Submitter Type */}
          <div>
            <label htmlFor="submitter-type" className="block text-sm font-semibold text-ink mb-2">
              {tRoot("register.profile.submitterTypeLabel")} {!submitterTypeLocked && <span className="text-danger">*</span>}
            </label>
            <AnimatedSelect
              id="submitter-type"
              options={submitterTypeOptions}
              placeholder={tRoot("register.profile.submitterTypePlaceholder")}
              value={submitterType}
              onChange={handleSubmitterTypeChange}
              disabled={submitterTypeLocked}
              clearable={false}
              invalid={!!identity.errors.submitterType}
              describedBy={identity.errors.submitterType ? errorIdFor("submitter-type") : undefined}
            />
            {identity.errors.submitterType && (
              <FieldError id={errorIdFor("submitter-type")}>{identity.errors.submitterType}</FieldError>
            )}
          </div>

          {/* Submission Channel */}
          <div>
            <label htmlFor="submission-channel" className="block text-sm font-semibold text-ink mb-2">
              {t("submissionChannel")} {!isSubmissionChannelLocked && <span className="text-danger">*</span>}
            </label>
            <AnimatedSelect
              id="submission-channel"
              options={submissionChannelOptions}
              placeholder={t("selectSubmissionChannel")}
              value={submissionChannel}
              onChange={handleChannelChange}
              disabled={isSubmissionChannelLocked}
              clearable={false}
              invalid={!!identity.errors.submissionChannel}
              describedBy={identity.errors.submissionChannel ? errorIdFor("submission-channel") : undefined}
            />
            {identity.errors.submissionChannel && (
              <FieldError id={errorIdFor("submission-channel")}>{identity.errors.submissionChannel}</FieldError>
            )}
            {channelOptionsUnavailable && (
              <p role="alert" className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs font-medium text-danger">
                <span>{submitterStatus === "failed" ? t("channelsLoadFailed") : t("channelsEmpty")}</span>
                <button
                  type="button"
                  onClick={() => void dispatch(fetchSubmitterOptionsThunk())}
                  className="font-semibold underline underline-offset-2 hover:text-danger"
                >
                  {t("retry")}
                </button>
              </p>
            )}
          </div>
        </div>
        {submitterType === "individual" && <IndividualFarmerForm {...identityForm} />}
        {(submitterType === "cooperative" || submitterType === "fpo") && <CooperativeFPOForm {...identityForm} />}
        {submitterType === "ngo" && <NGOForm {...identityForm} />}
        {submitterType === "woreda_kebele" && <WoredaKebeleForm {...identityForm} />}
        {submitterType === "development_agent" && (
          <DevelopmentAgentForm
            {...identityForm}
            faydaAddon={<FarmerLookup
                faydaId={identityValues.faydaId ?? ""}
                setIdentityValue={handleIdentityValue}
                onFarmerAreas={onFarmerAreas}
              />}
          />
        )}
      </div>

      {/* Card Footer */}
      <div className="bg-page-cool/50 p-4 border-t border-line rounded-b-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-y-2 items-center text-sm text-gray-600">
            <Info className="w-4 h-4 text-blue-600 mr-1.5" />
            {nothingToFill ? (
              <span>{t("readOnlyNote")}</span>
            ) : (
              <span>{tWizard.rich("requiredNote", { star: () => <span className="text-danger">*</span> })}</span>
            )}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-5 py-3 bg-brand-green text-white rounded-lg text-sm font-bold hover:bg-brand-green-dark transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-green-bright/50"
            >
              {tWizard("saveContinue")}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
