"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useSidebar } from "@/contexts/SidebarContext";
import { canAccessRoute } from "@/features/auth/permissions";
import { selectUser } from "@/features/auth/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { ORGANISATION_ROUTE, organisationKindOf } from "@/lib/organisationKind";
import {
  Building2,
  LayoutDashboard,
  FileText,
  PlusCircle,
  BarChart3,
  Users,
  ShieldCheck,
} from "lucide-react";
import { useText } from '@/i18n/useText';

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "All Grievances", href: "/all-grievances", icon: FileText },
  { name: "Submit Grievance", href: "/submit-grievance", icon: PlusCircle },
  { name: "Analytics & Reporting", href: "/analytics-reporting", icon: BarChart3 },
  { name: "User Management", href: "/user-management", icon: Users },
  { name: "Administration", href: "/administration", icon: ShieldCheck },
];

export function Sidebar() {
  const tx = useText();
  const pathname = usePathname();
  const { isSidebarCollapsed: isCollapsedPreference, isMobileSidebarOpen, closeMobileSidebar } = useSidebar();
  // The drawer always shows labels, whatever was chosen on a wider screen.
  const isSidebarCollapsed = isCollapsedPreference && !isMobileSidebarOpen;
  const tCommon = useTranslations("common");
  const user = useAppSelector(selectUser);
  // Only this item is translated so far; the rest of the labels still need their own pass.
  const tAnalytics = useTranslations("analytics");
  // The same deny-by-default map `proxy.ts` applies, so links the user can't open are hidden.
  const visibleNavItems = useMemo(() => {
    const seesAll = user?.userType === "staff";
    // An NGO / FPO representative's way back to their organisation's status
    // (or to finishing its registration) from the rest of the portal.
    const organisationKind = organisationKindOf(user);
    const items = organisationKind
      ? [...navItems, { name: "My Organisation", href: ORGANISATION_ROUTE[organisationKind], icon: Building2 }]
      : navItems;
    return items
      .filter((item) => canAccessRoute(item.href, user))
      .map((item) => {
        if (item.href === "/all-grievances" && !seesAll) {
          return { ...item, name: "My Grievances" };
        }
        return item;
      });
  }, [user]);

  useEffect(() => {
    if (!isMobileSidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileSidebar();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMobileSidebarOpen, closeMobileSidebar]);

  return (
    <>
    {isMobileSidebarOpen && (
      <button
        type="button"
        aria-label={tCommon("closeMenu")}
        onClick={closeMobileSidebar}
        className="fixed inset-0 z-30 bg-black/50 lg:hidden"
      />
    )}
    <div className={`h-dvh bg-sidebar flex flex-col flex-shrink-0 font-sans shadow-xl z-40 transition-all duration-300 max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:max-w-[85vw] lg:relative ${isMobileSidebarOpen ? '' : 'max-lg:invisible max-lg:-translate-x-full'} ${isSidebarCollapsed ? 'w-[88px]' : 'w-[280px]'}`}>

      {/* Logo Section — white like the header, holds the portal logo. Same height as the header (h-16) so the two line up. */}
      <div
        data-slot="sidebar-logo"
        className={`h-16 shrink-0 bg-white border-b border-line flex items-center justify-center transition-all duration-300 ${isSidebarCollapsed ? 'px-4' : 'px-6'}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a small same-origin logo; next/image adds nothing here */}
        <img
          src={isSidebarCollapsed ? "/brand/logo-mark.png" : "/brand/logo-full.png"}
          alt={tCommon("logoAlt")}
          className="h-9 w-auto max-w-full object-contain"
        />
      </div>

      {/* Navigation Section */}
      <nav className="flex-1 overflow-y-auto py-3">
        <ul className="space-y-2 px-4">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const label = item.href === "/analytics-reporting" ? tAnalytics("title") : tx(item.name);
            // Determine active state (matching dashboard route for visual demonstration)
            const isActive = pathname === item.href || (item.name === "Dashboard" && pathname?.includes("dashboard"));

            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  onClick={closeMobileSidebar}
                  className={`group flex items-center py-3 rounded-lg text-[15px] font-medium transition-all duration-200 ${isSidebarCollapsed ? 'justify-center px-0' : 'gap-4 px-4'
                    } ${isActive
                      ? "bg-brand-green-dark text-white shadow-sm font-semibold"
                      : "text-sidebar-text hover:bg-sidebar-hover hover:text-ink"
                    }`}
                  title={isSidebarCollapsed ? label : undefined}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className={`w-[22px] h-[22px] shrink-0 stroke-[1.5] ${isActive ? "text-white" : "text-sidebar-text group-hover:text-ink"}`} />
                  {!isSidebarCollapsed && (
                    <span className="whitespace-nowrap overflow-hidden transition-all duration-300">
                      {label}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
    </>
  );
}
