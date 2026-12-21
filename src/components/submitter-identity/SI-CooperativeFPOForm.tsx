"use client";

import { SIIdField, SIPhoneFormField, SITextField } from "./SI-fields";
import type { SIFormProps } from "./SI-types";
import { useTranslations } from "next-intl";

export const FIELDS = [
  { key: "orgName", label: "Organisation Name", required: true },
  { key: "registrationNumber", label: "Registration Number", required: true },
  { key: "representativeName", label: "Authorised Representative", required: true },
  { key: "memberCount", label: "Total Number of Members", required: false },
  { key: "representativeFaydaId", label: "Representative Fayda ID", required: true },
  { key: "phoneNumber", label: "Contact Mobile", required: true },
  { key: "email", label: "Contact Email ID", required: true },
];

export function CooperativeFPOForm({ values, setValue, hiddenFields = [], errors, onFieldBlur }: SIFormProps) {
  const tUi = useTranslations();
  const field = { values, setValue, errors, onFieldBlur };
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      <SITextField
        {...field}
        name="orgName"
        label={tUi("register.account.organisationNameLabel")}
        required
        placeholder={tUi("submitterForms.enterFullRegisteredOrganisationName")}
        className="md:col-span-2"
      />

      <SITextField
        {...field}
        name="registrationNumber"
        label={tUi("organisation.fields.taxId.label")}
        required
        placeholder={tUi("submitterForms.enterCoopXx2024Xxxx")}
      />

      <SITextField
        {...field}
        name="representativeName"
        label={tUi("organisation.fields.representativeName.label")}
        required
        placeholder={tUi("organisation.fields.representativeName.placeholder")}
      />

      <SITextField
        {...field}
        name="memberCount"
        label={tUi("organisation.fields.memberCount.label")}
        placeholder={tUi("organisation.fields.memberCount.placeholder")}
      />

      <SIIdField
        {...field}
        name="representativeFaydaId"
        label={tUi("submitterForms.representativeFaydaId")}
        required
      />

      {!hiddenFields.includes("phoneNumber") && (
        <SIPhoneFormField {...field} label={tUi("submitterForms.contactMobile")} required />
      )}

      {!hiddenFields.includes("email") && (
        <SITextField {...field} name="email" type="email" label={tUi("submitterForms.contactEmailId")} required placeholder={tUi("submitterForms.enterContactEmailId")} />
      )}
    </div>
  );
}
