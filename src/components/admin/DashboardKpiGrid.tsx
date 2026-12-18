"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Inbox,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { DashboardStats } from "@/lib/supabase/admin-queries";
import type {
  DashboardInsights,
  WeekDelta,
} from "@/lib/supabase/admin-dashboard-insights";
import { formatRequestsCountAr } from "@/components/admin/admin-formatters";
import "./dashboard-kpi.css";

function CountUpNumber({
  value,
  className,
}: {
  value: number;
  className: string;
}) {
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      value === 0 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const durationMs = 650;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out matching smooth count-up feel
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value]);

  return (
    <span className={`tabular-nums inline-block ${className}`}>{display}</span>
  );
}

function SparklineSvg({
  data,
  strokeColor,
  gradientId,
  label,
}: {
  data: number[];
  strokeColor: string;
  gradientId: string;
  label: string;
}) {
  const width = 112;
  const height = 32;
  const padX = 2;
  const padY = 4;

  const series = data.length >= 2 ? data : [0, 0];
  const maxVal = Math.max(...series, 1);
  const hasAny = series.some((n) => n > 0);
  const stepX = (width - padX * 2) / (series.length - 1);

  const coords = series.map((val, idx) => {
    const x = padX + idx * stepX;
    const y = hasAny
      ? height - padY - (val / maxVal) * (height - padY * 2)
      : height - 6;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  const linePoints = coords.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints = `${coords[0].x},${height} ${linePoints} ${
    coords[coords.length - 1].x
  },${height}`;
  const last = coords[coords.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      role="img"
      aria-label={`اتجاه آخر 14 يومًا: ${label}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#${gradientId})`} />
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={linePoints}
      />
      <circle cx={last.x} cy={last.y} r="2.5" fill={strokeColor} />
    </svg>
  );
}

function WeekTrendBadge({ delta }: { delta: WeekDelta }) {
  if (!delta.hasComparison) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-600">
        <span>لا بيانات سابقة</span>
      </span>
    );
  }

  if (delta.direction === "up") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
        <TrendingUp className="h-3.5 w-3.5 shrink-0" />
        <span className="tabular-nums">↑ {delta.pct}% عن الأسبوع الماضي</span>
      </span>
    );
  }

  if (delta.direction === "down") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
        <TrendingDown className="h-3.5 w-3.5 shrink-0" />
        <span className="tabular-nums">↓ {delta.pct}% عن الأسبوع الماضي</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
      <span className="tabular-nums">— 0% عن الأسبوع الماضي</span>
    </span>
  );
}

export function DashboardKpiGrid({
  stats,
  insights,
}: {
  stats: DashboardStats;
  insights: DashboardInsights;
}) {
  const cards = [
    {
      id: "total",
      title: "إجمالي الطلبات",
      value: stats.total,
      subtitle: "جميع الطلبات المسجلة في النظام",
      icon: Inbox,
      href: null as string | null,
      accentBar: "bg-[#244976]",
      borderClass: "border-[#DCE1E8]",
      iconCircleClass: "bg-[#EEF3F8] text-[#244976]",
      numberClass: "text-[#0F2036]",
      strokeColor: "#244976",
      sparkline: insights.sparklines.total,
      delta: insights.weekDeltas.total,
    },
    {
      id: "new",
      title: "طلبات جديدة",
      value: stats.newCount,
      subtitle: "بانتظار المعالجة والتوزيع",
      icon: AlertCircle,
      href: "/admin/requests?status=new",
      accentBar: "bg-emerald-500",
      borderClass: "border-emerald-200 hover:border-emerald-400",
      iconCircleClass: "bg-emerald-50 text-emerald-700",
      numberClass: "text-emerald-700",
      strokeColor: "#059669",
      sparkline: insights.sparklines.new,
      delta: insights.weekDeltas.new,
    },
    {
      id: "in-progress",
      title: "قيد المعالجة",
      value: stats.inProgressCount,
      subtitle: "جاري إعداد عروض الأسعار",
      icon: Clock,
      href: null as string | null,
      accentBar: "bg-amber-500",
      borderClass: "border-amber-200",
      iconCircleClass: "bg-amber-50 text-amber-700",
      numberClass: "text-amber-700",
      strokeColor: "#D97706",
      sparkline: insights.sparklines.inProgress,
      delta: insights.weekDeltas.inProgress,
    },
    {
      id: "completed",
      title: "طلبات مكتملة",
      value: stats.completedCount,
      subtitle: "تم إنجازها وتقديم العرض",
      icon: CheckCircle2,
      href: null as string | null,
      accentBar: "bg-[#244976]",
      borderClass: "border-blue-200",
      iconCircleClass: "bg-blue-50 text-[#244976]",
      numberClass: "text-[#244976]",
      strokeColor: "#244976",
      sparkline: insights.sparklines.completed,
      delta: insights.weekDeltas.completed,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const inner = (
          <div className="flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-semibold text-slate-700">
                  {card.title}
                </span>
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${card.iconCircleClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="flex items-end justify-between gap-2 my-1">
                <CountUpNumber
                  value={card.value}
                  className={`text-3xl font-bold font-mono ${card.numberClass}`}
                />
                <SparklineSvg
                  data={card.sparkline}
                  strokeColor={card.strokeColor}
                  gradientId={`sparkGrad-${card.id}`}
                  label={card.title}
                />
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 space-y-1">
              <WeekTrendBadge delta={card.delta} />
              <p className="text-xs text-slate-600">{card.subtitle}</p>
            </div>
          </div>
        );

        const baseCardClass = `relative overflow-hidden bg-white rounded-md border p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${card.borderClass}`;

        return (
          <div
            key={card.id}
            style={{ animationDelay: `${index * 45}ms` }}
            className="h-full admin-kpi-card-enter"
          >
            {card.href ? (
              <Link
                href={card.href}
                aria-label={`${card.title}: ${formatRequestsCountAr(card.value)} — عرض الطلبات الجديدة`}
                className={`block h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976] ${baseCardClass}`}
              >
                <div
                  className={`absolute top-0 right-0 left-0 h-1 ${card.accentBar}`}
                />
                {inner}
              </Link>
            ) : (
              <div className={baseCardClass}>
                <div
                  className={`absolute top-0 right-0 left-0 h-1 ${card.accentBar}`}
                />
                {inner}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
