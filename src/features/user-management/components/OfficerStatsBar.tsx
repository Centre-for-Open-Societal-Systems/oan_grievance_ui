import { useText } from '@/i18n/useText';

interface OfficerStatsBarProps {
  active: number;
  onLeave: number;
  inactive: number;
}

export function OfficerStatsBar({ active, onLeave, inactive }: OfficerStatsBarProps) {
  const tx = useText();
  return (
    <div className="flex items-center justify-end gap-5 text-xs font-medium text-gray-600">
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
        {tx('{count} Active', { count: active })}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-amber-500" />
        {tx('{count} On Leave', { count: onLeave })}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-red-500" />
        {tx('{count} Inactive', { count: inactive })}
      </span>
    </div>
  );
}
