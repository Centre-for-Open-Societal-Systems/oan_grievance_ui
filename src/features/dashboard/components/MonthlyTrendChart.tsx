"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useTranslations } from "next-intl";
import type { MonthlyTrendPoint } from "../types";
import { STATUS_COLORS } from "../utils/mapDashboardCharts";

export function MonthlyTrendChart({ data }: { data: MonthlyTrendPoint[] }) {
  const t = useTranslations("dashboard.overview");

  return (
    <div className="bg-white rounded-2xl flex flex-col h-[400px] border border-line-soft shadow-card hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
      <div className="px-6 py-5 border-b border-gray-200">
        <h3 className="text-[16px] font-semibold text-ink-strong tracking-tight">{t("monthlyTrend")}</h3>
      </div>

      <div className="flex-1 w-full -ml-4 p-6 pt-4 pb-2 focus:outline-none">
        <ResponsiveContainer width="100%" height="100%" className="focus:outline-none" style={{ outline: 'none' }}>
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            barGap={4}
            style={{ outline: 'none' }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-page)" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-subtle)', fontSize: 12, fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-subtle)', fontSize: 11, fontWeight: 500 }}
              allowDecimals={false}
              domain={[0, 'auto']}
            />
            <Tooltip
              cursor={{ fill: 'var(--color-page)', opacity: 0.4 }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', padding: '8px 12px' }}
              itemStyle={{ fontSize: '12px', padding: '2px 0' }}
              labelStyle={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-muted)', marginBottom: '2px' }}
            />
            <Bar
              dataKey="submitted"
              name={t("submitted")}
              fill={STATUS_COLORS.submitted}
              radius={[2, 2, 0, 0]}
              maxBarSize={30}
              isAnimationActive={true}
              animationDuration={1500}
              animationEasing="ease-out"
            />
            <Bar
              dataKey="resolved"
              name={t("resolved")}
              fill={STATUS_COLORS.resolved}
              radius={[2, 2, 0, 0]}
              maxBarSize={30}
              isAnimationActive={true}
              animationDuration={1500}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 text-[12px] text-gray-500 font-medium pb-6 pt-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          {t("submitted")}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-success"></span>
          {t("resolved")}
        </div>
      </div>
    </div>
  );
}
