import { CARD_HOVER, CARD_WHITE } from "./cardStyles";

/**
 * What the analytics cards and charts share, so one look is changed in one place.
 * Class names are written out in full so Tailwind sees them.
 */

/** Series and status colours. */
export const CHART_COLORS = {
  received: "var(--color-chart-blue)",
  resolved: "var(--color-emerald)",
  resolvedStroke: "var(--color-brand-green)",
  receivedFill: "var(--color-chart-blue-wash)",
  axisText: "var(--color-muted)",
  axisTextSlate: "var(--color-muted-cool)",
  grid: "var(--color-line-soft)",
  cursorFill: "var(--color-surface)",
  cursorStroke: "var(--color-line-slate)",
  polarGrid: "var(--color-line)",
  legendText: "var(--color-ink-slate-soft)",
} as const;

/** Entry-animation lengths, in milliseconds. Not played at all when the viewer prefers reduced motion. */
export const ANIMATION_MS = {
  bars: 1200,
  area: 1500,
} as const;

/** The frame of a chart card, with the lift it shares on hover. */
export const CHART_CARD = `${CARD_WHITE} ${CARD_HOVER} flex flex-col h-full`;

export const CHART_CARD_HEADER = "px-6 py-5 border-b border-line";
export const CHART_CARD_TITLE = "text-[16px] font-bold text-ink tracking-tight";

/** The floating box a chart shows on hover. */
export const TOOLTIP_BOX =
  "bg-white p-3 border border-line-soft rounded-lg shadow-[0_8px_30px_rgb(0,0,0,0.12)] min-w-35 z-50";
export const TOOLTIP_TITLE = "text-ink font-semibold text-[13px] mb-2 pb-2 border-b border-line-soft";

/** Room a chart is given. */
export const CHART_MIN_HEIGHT = "min-h-95";
export const CHART_HEIGHT = "h-95";
export const SKELETON_KPI_HEIGHT = "h-32.5";
export const SKELETON_CHART_HEIGHT = "h-115";

export const AXIS_TICK = { fontSize: 11, fill: CHART_COLORS.axisText, fontWeight: 500 } as const;
