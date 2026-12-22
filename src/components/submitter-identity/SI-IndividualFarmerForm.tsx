"use client";

import { SIIdField, SIPhoneFormField, SITextField } from "./SI-fields";
import type { SIFormProps } from "./SI-types";
import { useTranslations } from "next-intl";

export const FIELDS = [
  { key: "fullName", label: "Full Name", required: true },
  { key: "faydaId", label: "Fayda ID", required: true },
  { key: "phoneNumber", label: "Contact Number", required: true },
  { key: "email", label: "Contact Email ID", required: true },
];

export function IndividualFarmerForm({ values, setValue, hiddenFields = [], readOnlyFields, errors, onFieldBlur }: SIFormProps) {
  const tUi = useTranslations();
  const field = { values, setValue, errors, onFieldBlur, readOnlyFields };
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      {!hiddenFields.includes("fullName") && (
        <SITextField {...field} name="fullName" label={tUi("register.account.fullNameLabel")} required placeholder={tUi("submitterForms.enterFullName2")} />
      )}

      <SIIdField {...field} name="faydaId" label={tUi("submitGrievance.identityStep.farmerLookup.faydaId")} required />

      {!hiddenFields.includes("phoneNumber") && (
        <SIPhoneFormField {...field} label={tUi("submitterForms.contactNumber")} required placeholder={tUi("submitterForms.enterContactNumber")} />
      )}

      {!hiddenFields.includes("email") && (
        <SITextField {...field} name="email" type="email" label={tUi("submitterForms.contactEmailId")} required placeholder={tUi("submitterForms.enterContactEmailId")} />
      )}
    </div>
  );
}
