interface OfficerStatsBarProps {
  active: number;
  onLeave: number;
  inactive: number;
}

export function OfficerStatsBar({ active, onLeave, inactive }: OfficerStatsBarProps) {
  return (
    <div className="flex items-center justify-end gap-5 text-xs font-medium text-gray-600">
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-brand-green" />
        {active} Active
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-amber" />
        {onLeave} On Leave
      </span>
      <span className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-danger" />
        {inactive} Inactive
      </span>
    </div>
  );
}
