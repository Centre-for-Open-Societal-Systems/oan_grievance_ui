import { useTranslations } from "next-intl";

export function SubmitGrievanceHeader() {
  const t = useTranslations("submitGrievance.header");
  return (
    <div className="bg-white rounded-xl p-6 border border-line-soft shadow-card hover:-translate-y-1 hover:shadow-lg transition-all duration-300 rounded-xl">
      <div className="flex items-center gap-3 mb-2">
        <h1 className="text-2xl font-bold text-ink">{t("title")}</h1>
      </div>
      <p className="text-gray-500 text-sm">{t("subtitle")}</p>
    </div>
  );
}
