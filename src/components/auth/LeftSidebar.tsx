import { useTranslations } from "next-intl";
import { useText } from '@/i18n/useText';

interface LeftSidebarProps {
  /** Names the portal this panel fronts. */
  badge?: string;
}

export function LeftSidebar({ badge = 'Grievance Management Portal' }: LeftSidebarProps) {
  const tx = useText();
  const tUi = useTranslations();
  return (
    <div className="w-full md:w-[45%] bg-brand-green md:border-r border-b md:border-b-0 border-brand-green-dark p-5 sm:p-8 md:p-10 lg:p-14 flex flex-col relative overflow-hidden">
      <div className="mb-4 md:mb-16 relative z-10">
        <div className="inline-flex rounded-xl bg-white px-4 py-2.5 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-full.png" alt={tUi("common.logoAlt")} className="h-7 md:h-10 w-auto" />
        </div>
      </div>

      <div className="relative z-10">
        <span className="hidden md:inline-block px-4 py-1.5 bg-brand-tint text-brand-green-dark text-[10px] font-bold tracking-wider rounded-full uppercase mb-8 border border-brand-green-dark/25">
          {tx(badge)}
        </span>
        <h1 className="text-2xl md:text-4xl lg:text-5xl break-words font-bold text-white md:mb-6 leading-[1.2] tracking-tight">
          {tUi("auth.sidebar.resolving")}<br className="hidden md:inline" /> {tUi("auth.sidebar.grievances")}<br className="hidden md:inline" /> {tUi("auth.sidebar.buildingTrust")}
        </h1>
        <p className="hidden md:block text-white text-sm md:text-[15px] leading-relaxed max-w-sm font-medium pr-4">
          {tUi("auth.sidebar.aTransparentGrievanceRedressalSystem")}
        </p>
      </div>
    </div>
  );
}
