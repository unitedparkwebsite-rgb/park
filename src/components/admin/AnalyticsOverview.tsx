"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BarChart3,
  Calendar,
  Eye,
  Globe2,
  Monitor,
  ShieldCheck,
  Smartphone,
  Tablet,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import type {
  AnalyticsDelta,
  AnalyticsRangeDays,
  DetailedAnalyticsData,
} from "@/lib/validations/analytics";
import {
  formatGregorianDateAr,
  formatVisitorsCountAr,
  formatVisitsCountAr,
} from "@/components/admin/admin-formatters";

function formatShortDayAr(isoDay: string): string {
  const parsed = new Date(`${isoDay}T12:00:00+03:00`);
  if (Number.isNaN(parsed.getTime())) return isoDay;
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    timeZone: "Asia/Riyadh",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

function DeltaBadge({ delta, compareLabel }: { delta: AnalyticsDelta; compareLabel: string }) {
  if (delta.direction === "none" || delta.percent === null) {
    return (
      <span className="text-xs text-slate-500 font-medium">لا بيانات سابقة</span>
    );
  }
  if (delta.direction === "flat" || delta.percent === 0) {
    return (
      <span className="text-xs text-slate-600 font-medium">
        — دون تغيير {compareLabel}
      </span>
    );
  }
  const isUp = delta.direction === "up";
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
        isUp ? "text-emerald-700" : "text-rose-700"
      }`}
    >
      {isUp ? (
        <TrendingUp className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <TrendingDown className="h-3.5 w-3.5 shrink-0" />
      )}
      <span>
        {isUp ? `+${delta.percent}%` : `${delta.percent}%`} {compareLabel}
      </span>
    </span>
  );
}

function DailyTrafficChart({ data }: { data: DetailedAnalyticsData }) {
  const series = data.dailySeries;
  const [selectedIndex, setSelectedIndex] = useState<number>(
    Math.max(0, series.length - 1)
  );

  const safeIndex = Math.min(Math.max(0, selectedIndex), Math.max(0, series.length - 1));
  const activePoint = series[safeIndex];

  const width = 760;
  const height = 240;
  const padTop = 18;
  const padRight = 18;
  const padBottom = 34;
  const padLeft = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxRaw = Math.max(
    ...series.map((p) => Math.max(p.pageviews, p.uniqueVisitors)),
    0
  );
  const maxY = maxRaw === 0 ? 4 : Math.ceil(maxRaw / 4) * 4;
  const stepX = series.length > 1 ? plotW / (series.length - 1) : 0;

  const toX = (idx: number) =>
    series.length > 1 ? padLeft + idx * stepX : padLeft + plotW / 2;
  const toY = (val: number) => padTop + plotH - (val / maxY) * plotH;

  const pvLine = series.map((p, i) => `${toX(i).toFixed(1)},${toY(p.pageviews).toFixed(1)}`).join(" ");
  const uvLine = series.map((p, i) => `${toX(i).toFixed(1)},${toY(p.uniqueVisitors).toFixed(1)}`).join(" ");
  const pvArea =
    series.length > 1
      ? `${toX(0).toFixed(1)},${(padTop + plotH).toFixed(1)} ${pvLine} ${toX(series.length - 1).toFixed(1)},${(padTop + plotH).toFixed(1)}`
      : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxY * f));
  const labelStride = series.length <= 7 ? 1 : 5;

  return (
    <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[#DCE1E8]/80 mb-4">
        <div>
          <h2 className="text-sm font-bold text-[#0F2036]">
            حركة الزيارات اليومية
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            اضغط أو مرّر على أي يوم لعرض التفاصيل الدقيقة
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#244976]" />
            <span>الزيارات</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0891B2]" />
            <span>الزوار الفريدون</span>
          </span>
        </div>
      </div>

      {/* Selected Day Inline Summary Bar */}
      {activePoint && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[#0F2036] font-semibold">
            <Calendar className="h-3.5 w-3.5 text-[#244976] shrink-0" />
            <span>{formatGregorianDateAr(`${activePoint.day}T12:00:00+03:00`)}</span>
          </div>
          <div className="flex items-center gap-4 tabular-nums">
            <span className="font-semibold text-[#244976]">
              {formatVisitsCountAr(activePoint.pageviews)}
            </span>
            <span className="font-semibold text-cyan-700">
              {formatVisitorsCountAr(activePoint.uniqueVisitors)}
            </span>
          </div>
        </div>
      )}

      {maxRaw === 0 ? (
        <div className="py-14 text-center rounded-md border border-dashed border-[#DCE1E8] bg-[#F7F8FA]/60">
          <BarChart3 className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#0F2036]">
            لا توجد زيارات مسجّلة في هذه الفترة بعد
          </p>
          <p className="text-xs text-slate-500 mt-1">
            ستظهر البيانات اليومية تلقائيًا عند دخول الزوار إلى صفحات الموقع العام.
          </p>
        </div>
      ) : (
        <div className="w-full" dir="ltr">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="رسم بياني للزيارات اليومية والزوار الفريدين"
          >
            <defs>
              <linearGradient id="upg-pv-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#244976" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#244976" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {yTicks.map((tick) => {
              const y = toY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="#E5E9F0"
                    strokeDasharray={tick === 0 ? undefined : "4 4"}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[12px] tabular-nums"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Selected day guide */}
            {activePoint && (
              <line
                x1={toX(safeIndex)}
                y1={padTop}
                x2={toX(safeIndex)}
                y2={padTop + plotH}
                stroke="#244976"
                strokeOpacity="0.22"
                strokeWidth="1.5"
              />
            )}

            {/* Area + lines */}
            {pvArea && <polygon points={pvArea} fill="url(#upg-pv-area)" />}
            <polyline
              fill="none"
              stroke="#244976"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={pvLine}
            />
            <polyline
              fill="none"
              stroke="#0891B2"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="4 3"
              points={uvLine}
            />

            {/* X-axis labels */}
            {series.map((pt, idx) => {
              const isEdge = idx === 0 || idx === series.length - 1;
              if (!isEdge && idx % labelStride !== 0) return null;
              return (
                <text
                  key={pt.day}
                  x={toX(idx)}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-slate-500 text-[12px]"
                >
                  {formatShortDayAr(pt.day)}
                </text>
              );
            })}

            {/* Interactive hit targets */}
            {series.map((pt, idx) => {
              const cx = toX(idx);
              const cyPv = toY(pt.pageviews);
              const cyUv = toY(pt.uniqueVisitors);
              const isSelected = idx === safeIndex;
              const hitW = Math.max(18, stepX || 24);
              return (
                <g key={pt.day}>
                  <circle
                    cx={cx}
                    cy={cyPv}
                    r={isSelected ? 5 : 3}
                    fill="#244976"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={cx}
                    cy={cyUv}
                    r={isSelected ? 4.5 : 2.5}
                    fill="#0891B2"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={cx - hitW / 2}
                    y={padTop}
                    width={hitW}
                    height={plotH}
                    fill="transparent"
                    className="cursor-pointer focus:outline-none"
                    tabIndex={0}
                    aria-label={`${pt.day}: ${pt.pageviews} زيارة، ${pt.uniqueVisitors} زائر`}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onFocus={() => setSelectedIndex(idx)}
                    onClick={() => setSelectedIndex(idx)}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}

function ShareBar({
  label,
  value,
  percent,
  barClass,
  icon,
}: {
  label: string;
  value: number;
  percent: number;
  barClass: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[#0F2036] font-medium min-w-0">
          {icon}
          <span className="truncate">{label}</span>
        </div>
        <div className="flex items-center gap-2 tabular-nums shrink-0">
          <span className="font-bold text-[#0F2036]">
            {value.toLocaleString("en-US")}
          </span>
          <span className="text-slate-500 w-10 text-left">{percent}%</span>
        </div>
      </div>
      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${barClass}`}
          style={{ width: `${Math.min(100, Math.max(percent, value > 0 ? 3 : 0))}%` }}
        />
      </div>
    </div>
  );
}

export function AnalyticsOverview({
  data,
  rangeDays,
}: {
  data: DetailedAnalyticsData;
  rangeDays: AnalyticsRangeDays;
}) {
  const compareLabel =
    rangeDays === 7 ? "عن الـ 7 أيام السابقة" : "عن الـ 30 يومًا السابقة";

  const totalDevices =
    data.devices.mobile + data.devices.tablet + data.devices.desktop;
  const totalLocales = data.locales.ar + data.locales.en;
  const pct = (part: number, whole: number) =>
    whole > 0 ? Math.round((part / whole) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white rounded-md border border-[#DCE1E8] px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Calendar className="h-4 w-4 text-[#244976] shrink-0" />
          <span>الفترة المعروضة (بتوقيت الرياض):</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/analytics?range=7"
            className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-4 py-2 text-xs font-semibold border transition-colors duration-200 ${
              rangeDays === 7
                ? "bg-[#244976] text-white border-[#244976]"
                : "bg-[#F7F8FA] text-[#0F2036] border-[#DCE1E8] hover:border-[#244976] hover:text-[#244976]"
            }`}
          >
            آخر 7 أيام
          </Link>
          <Link
            href="/admin/analytics?range=30"
            className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-4 py-2 text-xs font-semibold border transition-colors duration-200 ${
              rangeDays === 30
                ? "bg-[#244976] text-white border-[#244976]"
                : "bg-[#F7F8FA] text-[#0F2036] border-[#DCE1E8] hover:border-[#244976] hover:text-[#244976]"
            }`}
          >
            آخر 30 يومًا
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600">
              إجمالي الزيارات
            </span>
            <div className="h-8 w-8 rounded-full bg-[#244976]/10 flex items-center justify-center text-[#244976]">
              <Eye className="h-4 w-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-[#0F2036] tabular-nums">
            {data.totalPageviews.toLocaleString("en-US")}
          </p>
          <div className="mt-2">
            <DeltaBadge delta={data.pageviewsDelta} compareLabel={compareLabel} />
          </div>
        </div>

        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600">
              الزوار الفريدون اليوميون
            </span>
            <div className="h-8 w-8 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-700">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-[#0F2036] tabular-nums">
            {data.totalUniqueVisitors.toLocaleString("en-US")}
          </p>
          <div className="mt-2">
            <DeltaBadge delta={data.visitorsDelta} compareLabel={compareLabel} />
          </div>
        </div>

        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600">
              زيارات اليوم
            </span>
            <div className="h-8 w-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-700">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-[#0F2036] tabular-nums">
            {data.todayPageviews.toLocaleString("en-US")}
          </p>
          <p className="text-xs text-slate-600 mt-2">
            {formatVisitorsCountAr(data.todayUniqueVisitors)} اليوم
          </p>
        </div>

        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600">
              المتوسط اليومي
            </span>
            <div className="h-8 w-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-700">
              <BarChart3 className="h-4 w-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-[#0F2036] tabular-nums">
            {data.avgPerDay.toLocaleString("en-US")}
          </p>
          <p className="text-xs text-slate-600 mt-2">
            زيارة يوميًا خلال {rangeDays} يومًا
          </p>
        </div>
      </div>

      {/* Interactive Daily Chart */}
      <DailyTrafficChart data={data} />

      {/* Devices & Languages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE1E8]/80">
            <h2 className="text-sm font-bold text-[#0F2036]">توزيع الأجهزة</h2>
            <Smartphone className="h-4 w-4 text-[#244976]" />
          </div>

          <ShareBar
            label="الجوال (Mobile)"
            value={data.devices.mobile}
            percent={pct(data.devices.mobile, totalDevices)}
            barClass="bg-[#244976]"
            icon={<Smartphone className="h-3.5 w-3.5 text-[#244976] shrink-0" />}
          />
          <ShareBar
            label="الكمبيوتر (Desktop)"
            value={data.devices.desktop}
            percent={pct(data.devices.desktop, totalDevices)}
            barClass="bg-cyan-600"
            icon={<Monitor className="h-3.5 w-3.5 text-cyan-700 shrink-0" />}
          />
          <ShareBar
            label="التابلت (Tablet)"
            value={data.devices.tablet}
            percent={pct(data.devices.tablet, totalDevices)}
            barClass="bg-amber-500"
            icon={<Tablet className="h-3.5 w-3.5 text-amber-600 shrink-0" />}
          />
        </div>

        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE1E8]/80">
            <h2 className="text-sm font-bold text-[#0F2036]">توزيع اللغة</h2>
            <Globe2 className="h-4 w-4 text-[#244976]" />
          </div>

          <ShareBar
            label="النسخة العربية (/ar)"
            value={data.locales.ar}
            percent={pct(data.locales.ar, totalLocales)}
            barClass="bg-[#244976]"
          />
          <ShareBar
            label="النسخة الإنجليزية (/en)"
            value={data.locales.en}
            percent={pct(data.locales.en, totalLocales)}
            barClass="bg-emerald-600"
          />
          <p className="text-xs text-slate-500 pt-1">
            تُحتسب اللغة من المسار الذي تصفّحه الزائر فعليًا في الموقع العام.
          </p>
        </div>
      </div>

      {/* Top Pages & Traffic Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE1E8]/80 mb-4">
            <h2 className="text-sm font-bold text-[#0F2036]">
              أكثر الصفحات زيارة
            </h2>
            <span className="text-xs text-slate-500">أعلى 15 صفحة</span>
          </div>

          {data.topPages.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              لا توجد بيانات صفحات في هذه الفترة.
            </p>
          ) : (
            <ul className="space-y-3">
              {data.topPages.map((page) => (
                <li key={page.path} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0F2036] truncate">
                        {page.labelAr}
                      </p>
                      <p
                        dir="ltr"
                        className="font-mono text-slate-500 truncate text-right"
                      >
                        {page.path}
                      </p>
                    </div>
                    <div className="text-left shrink-0 tabular-nums">
                      <p className="font-bold text-[#0F2036]">
                        {page.pageviews.toLocaleString("en-US")}
                      </p>
                      <p className="text-slate-500">{page.sharePercent}%</p>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#244976]"
                      style={{
                        width: `${Math.min(100, Math.max(page.sharePercent, 3))}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE1E8]/80 mb-4">
            <h2 className="text-sm font-bold text-[#0F2036]">مصادر الزيارة</h2>
            <span className="text-xs text-slate-500">أعلى 10 مصادر</span>
          </div>

          {data.topReferrers.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              لا توجد مصادر زيارة مسجّلة في هذه الفترة.
            </p>
          ) : (
            <ul className="space-y-3">
              {data.topReferrers.map((ref) => (
                <li key={ref.domain} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0F2036] truncate">
                        {ref.labelAr}
                      </p>
                      {ref.domain !== "direct" && ref.labelAr !== ref.domain && (
                        <p
                          dir="ltr"
                          className="font-mono text-slate-500 truncate text-right"
                        >
                          {ref.domain}
                        </p>
                      )}
                    </div>
                    <div className="text-left shrink-0 tabular-nums">
                      <p className="font-bold text-[#0F2036]">
                        {ref.visits.toLocaleString("en-US")}
                      </p>
                      <p className="text-slate-500">{ref.sharePercent}%</p>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cyan-600"
                      style={{
                        width: `${Math.min(100, Math.max(ref.sharePercent, 3))}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Privacy Notice Footer */}
      <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-4 py-3 text-xs text-slate-600 flex items-start gap-2.5">
        <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          خصوصية الزوار محفوظة: لا يستخدم النظام كوكيز تتبع، ولا يخزّن عناوين IP أو
          أي بيانات شخصية. يُحتسب الزائر الفريد يوميًا عبر تجزئة مشفّرة مؤقتة
          تُحذف تلقائيًا بعد 45 يومًا، وتُستبعد البوتات وزيارات لوحة التحكم
          تلقائيًا.
        </p>
      </div>
    </div>
  );
}
