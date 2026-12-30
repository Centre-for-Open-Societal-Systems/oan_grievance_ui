"use client";

import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { NotificationBell } from "./NotificationBell";
import { UserProfile } from "./UserProfile";

/**
 * The top bar of the organisation onboarding screens. Same bell, language
 * picker and account menu as the dashboard `Header`, but no sidebar toggle and
 * no grievance search: an organisation that has not finished onboarding has no
 * dashboard to navigate yet.
 */
export function OrganisationHeader({ title }: { title: string }) {
  return (
    <header className="h-16 bg-white shadow-md flex items-center justify-between gap-2 px-3 sm:px-6 sticky top-0 z-30 w-full shrink-0">
      <h1 className="min-w-0 line-clamp-2 leading-tight text-base sm:text-lg xl:text-[22px] font-bold text-ink-slate tracking-tight">{title}</h1>

      <div className="flex shrink-0 items-center gap-2 sm:gap-5">
        <NotificationBell />
        <div className="hidden sm:block h-7 w-[1px] bg-gray-200 mx-1" />
        <LanguageSelector />
        <UserProfile />
      </div>
    </header>
  );
}
