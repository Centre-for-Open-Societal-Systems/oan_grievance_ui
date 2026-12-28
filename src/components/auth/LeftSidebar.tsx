import { useTranslations } from "next-intl";
import { useText } from '@/i18n/useText';

const activeOfficers = [
  { src: '/bb4a5b79fae40c0a468fa967443678ee9eb31bee.jpg', alt: 'Officer 1' },
  { src: '/c08326dd4541f98026723b0901e8ecaa33f73c17.jpg', alt: 'Officer 2' },
  { src: '/15546d74033e37b4f05979285cbde9b0d8a08256.jpg', alt: 'Officer 3' },
];

interface LeftSidebarProps {
  /** Names the portal this panel fronts. */
  badge?: string;
}

export function LeftSidebar({ badge = 'Grievance Management Portal' }: LeftSidebarProps) {
  const tx = useText();
  const tUi = useTranslations();
  return (
    <div className="w-full md:w-[45%] bg-brand-green md:border-r border-b md:border-b-0 border-brand-green-dark p-6 sm:p-10 md:p-14 flex flex-col relative overflow-hidden">
      <div className="mb-16 relative z-10">
        <div className="inline-flex rounded-xl bg-white px-4 py-2.5 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-full.png" alt="Ethiopian ARTI" className="h-9 sm:h-10 w-auto" />
        </div>
      </div>

      <div className="relative z-10 mb-8 md:mb-0">
        <span className="inline-block px-4 py-1.5 bg-brand-tint text-brand-green-dark text-[10px] font-bold tracking-wider rounded-full uppercase mb-8 border border-brand-green-dark/25">
          {tx(badge)}
        </span>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-[1.2] tracking-tight">
          {tUi("auth.sidebar.resolving")}<br />{tUi("auth.sidebar.grievances")}<br />{tUi("auth.sidebar.buildingTrust")}
        </h1>
        <p className="text-white text-sm md:text-[15px] leading-relaxed max-w-sm font-medium pr-4">
          {tUi("auth.sidebar.aTransparentGrievanceRedressalSystem")}
        </p>
      </div>

      <div className="mt-8 md:mt-auto relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex -space-x-3">
          {activeOfficers.map((officer, index) => (
            <div key={index} className="w-10 h-10 rounded-full border-2 border-white overflow-hidden flex items-center justify-center bg-white z-[3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={officer.src} alt={officer.alt} width={80} height={80} className="w-full h-full object-cover" />
            </div>
          ))}
          <div className="w-10 h-10 rounded-full bg-ink border-2 border-white flex items-center justify-center text-[10px] font-bold text-white z-[0]">
            +2k
          </div>
        </div>
        <span className="text-xs text-white font-medium">{tUi("auth.sidebar.activeOfficersHandlingCasesToday")}</span>
      </div>
    </div>
  );
}
