"use client";

import { Menu } from "lucide-react";
import { useSidebar } from "@/contexts/SidebarContext";
import { useTranslations } from "next-intl";
import { UserProfile } from "./UserProfile";
import { NotificationBell } from "./NotificationBell";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { useText } from "@/i18n/useText";

export function Header() {
  const { toggleSidebar } = useSidebar();
  const tCommon = useTranslations("common");
  const tx = useText();

  return (
    <header className="h-16 bg-white shadow-md flex items-center justify-between gap-2 px-3 sm:px-6 shrink-0 sticky top-0 z-30 w-full">

      {/* Left Section: Menu + Title */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <button
          type="button"
          aria-label={tCommon("toggleMenu")}
          onClick={toggleSidebar}
          className="text-slate-800 hover:text-white hover:bg-brand-green-dark focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green transition-all duration-300 p-1.5 -ml-1.5 rounded-lg"
        >
          <Menu className="w-6 h-6 stroke-[2.5]" />
        </button>
        {/* The product name, fixed — each page shows its own title in its card below. */}
        <span className="min-w-0 line-clamp-2 leading-tight text-base sm:text-lg xl:text-[22px] font-bold text-ink-slate tracking-tight">{tx("Access to Grievance")}</span>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-5">

        {/* Notifications */}
        <NotificationBell />

        {/* Vertical Divider */}
        <div className="hidden sm:block h-7 w-[1px] bg-gray-200 mx-1"></div>

        {/* Language Selector */}
        <LanguageSelector />

        {/* User Profile */}
        <UserProfile />

      </div>
    </header>
  );
}
