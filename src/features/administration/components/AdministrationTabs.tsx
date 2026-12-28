import { GitBranch, Mail, FileText, Timer } from 'lucide-react';
import { useText } from '@/i18n/useText';

interface AdministrationTabsProps {
  activeTab: string;
  onTabChange: (tabName: string) => void;
}

export function AdministrationTabs({ activeTab, onTabChange }: AdministrationTabsProps) {
  const tx = useText();
  const tabs = [
    { name: 'Category Configuration', icon: GitBranch, active: activeTab === 'Category Configuration' },
    { name: 'SLA Rules', icon: Timer, active: activeTab === 'SLA Rules' },
    { name: 'Notification Config', icon: Mail, active: activeTab === 'Notification Config' },
    { name: 'Response Templates', icon: FileText, active: activeTab === 'Response Templates' },
  ];

  return (
    <div className="bg-gray-50 rounded-xl p-2 border border-line-soft shadow-card hover:-translate-y-1 hover:shadow-lg transition-all duration-300 rounded-xl">
      <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
        {tabs.map((tab, idx) => (
          <button
            key={idx}
            onClick={() => onTabChange(tab.name)}
            className={`flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-2 py-3 px-4 sm:px-6 flex-1 rounded-xl transition-all duration-200 ${tab.active
              ? 'bg-white border border-gray-200 shadow-sm text-slate-700 font-semibold'
              : 'border border-transparent text-gray-500 hover:text-ink hover:bg-gray-100/50'
              }`}
          >
            <tab.icon size={22} className={`sm:w-[26px] sm:h-[26px] shrink-0 ${tab.active ? 'text-brand-green' : 'text-icon-slate'}`} />
            <span className={`text-[14px] font-semibold text-left sm:text-center`}>{tx(tab.name)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
