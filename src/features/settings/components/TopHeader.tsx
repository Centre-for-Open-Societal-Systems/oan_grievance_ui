import { useTranslations } from "next-intl";

export function TopHeader() {
  const tUi = useTranslations();
  return (
    <div className="bg-white rounded-xl p-6 font-sans border border-line-soft shadow-card hover:-translate-y-1 hover:shadow-lg transition-all duration-300 rounded-xl">
      <h1 className="text-2xl font-bold text-ink mb-2">{tUi("settings.settings")}</h1>
      <p className="text-[15px] text-gray-500 font-medium">
        {tUi("settings.systemConfigurationOptionsWillBe")}
      </p>
    </div>
  );
}
