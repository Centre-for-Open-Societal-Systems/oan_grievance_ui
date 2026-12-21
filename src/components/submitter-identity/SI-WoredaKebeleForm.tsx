"use client";

import { SIIdField, SIPhoneFormField, SITextField } from "./SI-fields";
import type { SIFormProps } from "./SI-types";
import { useTranslations } from "next-intl";

export const FIELDS = [
  { key: "officeName", label: "Woreda / Kebele Office Name", required: true },
  { key: "adminZone", label: "Administrative Zone", required: true },
  { key: "responsibleOfficial", label: "Responsible Official", required: true },
  { key: "officialFaydaId", label: "Official's Fayda ID", required: true },
  { key: "phoneNumber", label: "Contact Mobile", required: true },
  { key: "email", label: "Contact Email ID", required: true },
];

export function WoredaKebeleForm({ values, setValue, hiddenFields = [], errors, onFieldBlur }: SIFormProps) {
  const tUi = useTranslations();
  const field = { values, setValue, errors, onFieldBlur };
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      <SITextField
        {...field}
        name="officeName"
        label={tUi("submitterForms.woredaKebeleOfficeName")}
        required
        placeholder={tUi("submitterForms.enterWoredaOrKebeleOffice")}
      />

      <SITextField
        {...field}
        name="adminZone"
        label={tUi("submitterForms.administrativeZone")}
        required
        placeholder={tUi("submitterForms.enterTheZoneThisOffice")}
      />

      <SITextField
        {...field}
        name="responsibleOfficial"
        label={tUi("submitterForms.responsibleOfficial")}
        required
        placeholder={tUi("submitterForms.enterOfficialSFullName")}
      />

      <SIIdField
        {...field}
        name="officialFaydaId"
        label={tUi("submitterForms.officialSFaydaId")}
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
