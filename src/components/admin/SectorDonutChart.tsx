"use client";

import { Building2, Home, TrendingUp, Wrench } from "lucide-react";
import type { DashboardStats } from "@/lib/supabase/admin-queries";
import {
  formatGregorianDateAr,
  formatRelativeTimeAr,
  formatRequestsCountAr,
} from "@/components/admin/admin-formatters";

export function SectorDonutChart({
  stats,
  fetchedAt,
}: {
  stats: DashboardStats;
  fetchedAt: string;
}) {
  const total = stats.total || 0;
  const sectors = [
    {
      key: "pumps",
      label: "بارك للمضخات",
      count: stats.sectors.pumps,
      pct: total > 0 ? Math.round((stats.sectors.pumps / total) * 100) : 0,
      color: "#0891B2",
      dotClass: "bg-cyan-600",
      icon: Wrench,
    },
    {
      key: "contracting",
      label: "بارك للمقاولات",
      count: stats.sectors.contracting,
      pct: total > 0 ? Math.round((stats.sectors.contracting / total) * 100) : 0,
      color: "#D97706",
      dotClass: "bg-amber-500",
      icon: Building2,
    },
    {
      key: "real-estate",
      label: "بارك للعقار",
      count: stats.sectors.realEstate,
      pct: total > 0 ? Math.round((stats.sectors.realEstate / total) * 100) : 0,
      color: "#244976",
      dotClass: "bg-[#244976]",
      icon: Home,
    },
  ];

  const radius = 64;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius;
  const nonZeroSectors = sectors.filter((s) => s.count > 0);

  let cumulativeFraction = 0;
  const segments = nonZeroSectors.map((sector) => {
    const fraction = total > 0 ? sector.count / total : 0;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return {
      ...sector,
      dashArray: `${dashLength} ${Math.max(0, circumference - dashLength)}`,
      dashOffset,
    };
  });

  const fetchedAtMs = new Date(fetchedAt).getTime();
  const relativeUpdated = formatRelativeTimeAr(
    fetchedAt,
    Number.isNaN(fetchedAtMs) ? Date.now() : fetchedAtMs
  );
  const fullUpdatedTitle = formatGregorianDateAr(fetchedAt, {
    includeTime: true,
  });

  return (
    <div className="lg:col-span-1 bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[#DCE1E8]/80 mb-5">
          <h2 className="text-sm font-bold text-[#0F2036]">
            توزيع الطلبات حسب القطاع
          </h2>
          <TrendingUp className="h-4 w-4 text-[#244976]" />
        </div>

        {/* SVG Donut Chart */}
        <div className="flex items-center justify-center my-2">
          <div className="relative h-44 w-44">
            <svg
              viewBox="0 0 180 180"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={
                total === 0
                  ? "توزيع الطلبات: لا توجد طلبات"
                  : `توزيع الطلبات: إجمالي ${formatRequestsCountAr(total)}`
              }
            >
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="#EEF2F6"
                strokeWidth={strokeWidth}
              />
              {segments.map((seg) => (
                <circle
                  key={seg.key}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-2xl font-bold font-mono text-[#0F2036] tabular-nums">
                {total}
              </span>
              <span className="text-xs font-medium text-slate-600 mt-0.5">
                إجمالي الطلبات
              </span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <ul className="mt-5 space-y-3">
          {sectors.map((sector) => {
            const isZero = sector.count === 0;
            const Icon = sector.icon;
            return (
              <li
                key={sector.key}
                className="flex items-center justify-between gap-3 py-1"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                      isZero ? "bg-slate-300" : sector.dotClass
                    }`}
                  />
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isZero ? "text-slate-400" : "text-slate-600"
                    }`}
                  />
                  <span
                    className={`text-xs font-semibold truncate ${
                      isZero ? "text-slate-500" : "text-[#0F2036]"
                    }`}
                  >
                    {sector.label}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isZero ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {formatRequestsCountAr(sector.count)}
                  </span>
                  <span
                    className={`inline-block min-w-[40px] text-end text-xs font-bold font-mono tabular-nums ${
                      isZero ? "text-slate-500" : "text-[#0F2036]"
                    }`}
                    dir="ltr"
                  >
                    {sector.pct}%
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 pt-3.5 border-t border-[#DCE1E8]/80 flex items-center justify-between text-xs text-slate-600">
        <span title={fullUpdatedTitle}>آخر تحديث: {relativeUpdated}</span>
      </div>
    </div>
  );
}
