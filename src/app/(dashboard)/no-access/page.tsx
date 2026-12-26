import { getTranslations } from "next-intl/server";

// Every signed-in user can reach this route (`UNRESTRICTED_ROUTES` in permissions.ts). It is where
// someone whose permissions give the chosen view no home lands.
export default async function NoAccessPage() {
  const t = await getTranslations("noAccess");

  return (
    <div className="flex h-full items-center justify-center">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-bold text-gray-900">{t("heading")}</h1>
        <p className="mt-2 text-sm text-gray-600">{t("body")}</p>
      </div>
    </div>
  );
}
