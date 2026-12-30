import type { ElementType, ReactElement } from "react";

interface KPICardProps {
  readonly title: string;
  readonly value: string | number;
  readonly unit?: string;
  /** Left out when there is nothing to say (no comparison, no basis). */
  readonly subtitle?: string;
  readonly subtitleColor: string;
  readonly iconBgColor: string;
  readonly Icon: ElementType;
  readonly iconColor: string;
}

export function KPICard({
  title,
  value,
  unit,
  subtitle,
  subtitleColor,
  iconBgColor,
  Icon,
  iconColor,
}: KPICardProps): ReactElement {
  return (
    <div className="h-full bg-white rounded-[20px] px-4 2xl:px-6 py-5 gap-2 border border-line-soft flex justify-between items-center transition-transform duration-300 hover:-translate-y-2 hover:shadow-[0px_12px_28px_-6px_rgba(0,0,0,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 shadow-card group">
      <div className="flex min-w-0 flex-col gap-0.5">
        {subtitle && (
          <span className="text-[13px] font-semibold tracking-wide" style={{ color: subtitleColor }}>
            {subtitle}
          </span>
        )}
        <div className="flex items-baseline mt-1.5">
          <span className="text-[30px] 2xl:text-[38px] font-extrabold text-ink-forest-deep tracking-tight leading-none">{value}</span>
          {unit && <span className="text-[15px] font-semibold text-muted ml-1.5">{unit}</span>}
        </div>
        <p className="text-[15px] font-medium text-muted mt-1.5">{title}</p>
      </div>
      <div
        className="w-14 h-14 2xl:w-20 2xl:h-20 rounded-[18px] flex items-center justify-center shrink-0 transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        style={{ backgroundColor: iconBgColor }}
      >
        <Icon
          className="w-8 h-8 2xl:w-12 2xl:h-12 transition-transform duration-500 ease-out group-hover:scale-125 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0"
          color={iconColor}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
