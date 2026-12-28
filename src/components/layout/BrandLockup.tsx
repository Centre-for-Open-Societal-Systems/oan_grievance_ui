import { useText } from '@/i18n/useText';

export const BRAND_NAME = 'Ethiopia OpenAgriNet';
export const BRAND_PRODUCT = 'Grievance Management';

interface BrandLockupProps {
  /** Logo only, for the collapsed sidebar. */
  compact?: boolean;
  size?: 'md' | 'lg';
  /** `light` is drawn for a green panel; `dark` for a white one (logo in Primary green, dark text). */
  tone?: 'light' | 'dark';
}

/**
 * The portal's logo and name, the same on every screen: the login panel and
 * the dashboard sidebar. The login panel sits on the brand green, so it is drawn
 * light; the sidebar is white, so it passes `tone="dark"`.
 */
export function BrandLockup({ compact = false, size = 'md', tone = 'light' }: BrandLockupProps) {
  const tx = useText();
  const logoHeight = size === 'lg' ? 'h-[28px] sm:h-[34px]' : 'h-[30px]';
  const dark = tone === 'dark';

  return (
    <div className="flex items-center gap-3 min-w-0">
      <span
        role={compact ? 'img' : undefined}
        aria-label={compact ? BRAND_NAME : undefined}
        aria-hidden={compact ? undefined : true}
        className={`${logoHeight} aspect-[1277/851] shrink-0 ${dark ? 'bg-brand-green' : 'bg-white'} [mask:url(/logo.svg)_center/contain_no-repeat]`}
      />
      {!compact && (
        <div
          className={`flex flex-col border-l-2 pl-3 overflow-hidden whitespace-nowrap ${dark ? 'border-line' : 'border-white/30'}`}
        >
          <span className={`text-[13px] font-bold leading-tight tracking-wide ${dark ? 'text-ink' : 'text-white'}`}>
            {BRAND_NAME}
          </span>
          <span className={`text-[11px] font-medium leading-tight tracking-wide ${dark ? 'text-ink-mid' : 'text-white'}`}>
            {tx(BRAND_PRODUCT)}
          </span>
        </div>
      )}
    </div>
  );
}
