"use client";

import { Menu } from "lucide-react";
import { useSidebar } from "@/contexts/SidebarContext";
import { useTranslations } from "next-intl";
import { UserProfile } from "./UserProfile";
import { NotificationBell } from "./NotificationBell";
import { LanguageSelector } from "@/components/ui/LanguageSelector";

export function Header() {
  const { toggleSidebar } = useSidebar();
  const tCommon = useTranslations("common");

  return (
    <header className="h-16 bg-white shadow-md flex items-center justify-between px-6 sticky top-0 z-30 w-full">

      {/* Left Section: Menu + Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="text-slate-800 hover:text-white hover:bg-brand-green-teal-deep focus:outline-none transition-all duration-300 p-1.5 -ml-1.5 rounded-lg"
        >
          <Menu className="w-6 h-6 stroke-[2.5]" />
        </button>
        {/* The product name, fixed — each page shows its own title in its card below. */}
        <span className="text-[22px] font-bold text-ink-slate tracking-tight">{tCommon("accessToGrievance")}</span>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-5">

        {/* Notifications */}
        <NotificationBell />

        {/* Vertical Divider */}
        <div className="h-7 w-[1px] bg-gray-200 mx-1"></div>

        {/* Language Selector */}
        <LanguageSelector />

        {/* User Profile */}
        <UserProfile />

      </div>
    </header>
  );
}
