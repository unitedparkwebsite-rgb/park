import Link from "next/link";
import {
  BarChart3,
  ChevronLeft,
  Database,
  Eye,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  ANALYTICS_MIGRATION_REQUIRED_MESSAGE,
  getDashboardAnalyticsSummary,
} from "@/lib/supabase/analytics";
import {
  formatVisitorsCountAr,
  formatVisitsCountAr,
} from "@/components/admin/admin-formatters";
import type {
  AnalyticsDelta,
  AnalyticsSeriesPoint,
} from "@/lib/validations/analytics";

function MiniVisitsSparkline({ data }: { data: AnalyticsSeriesPoint[] }) {
  const width = 180;
  const height = 44;
  const padX = 3;
  const padY = 5;

  const series = data.length >= 2 ? data : [
    { day: "", pageviews: 0, uniqueVisitors: 0 },
    { day: "", pageviews: 0, uniqueVisitors: 0 },
  ];
  const maxVal = Math.max(...series.map((d) => d.pageviews), 1);
  const hasAny = series.some((d) => d.pageviews > 0);
  const stepX = (width - padX * 2) / (series.length - 1);

  const coords = series.map((pt, idx) => {
    const x = padX + idx * stepX;
    const y = hasAny
      ? height - padY - (pt.pageviews / maxVal) * (height - padY * 2)
      : height - 7;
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
      className="w-full max-w-[200px] h-11 overflow-visible"
      role="img"
      aria-label="مؤشر زيارات آخر 14 يومًا"
    >
      <defs>
        <linearGradient id="upg-visits-spark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#244976" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#244976" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill="url(#upg-visits-spark)" />
      <polyline
        fill="none"
        stroke="#244976"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={linePoints}
      />
      <circle cx={last.x} cy={last.y} r="3" fill="#244976" />
    </svg>
  );
}

function DeltaPill({ delta }: { delta: AnalyticsDelta }) {
  if (delta.direction === "none" || delta.percent === null) {
    return (
      <span className="text-xs font-medium text-slate-500">لا بيانات سابقة</span>
    );
  }
  if (delta.direction === "flat" || delta.percent === 0) {
    return <span className="text-xs font-medium text-slate-600">— 0%</span>;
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
      <span>{isUp ? `+${delta.percent}%` : `${delta.percent}%`} عن الأسبوع الماضي</span>
    </span>
  );
}

export function DashboardAnalyticsWidgetSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="جاري تحميل إحصاءات الزوار"
      className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs animate-pulse motion-reduce:animate-none"
    >
      <div className="flex items-center justify-between pb-3 border-b border-[#DCE1E8]/80 mb-4">
        <div className="h-5 w-44 rounded-sm bg-slate-200" />
        <div className="h-4 w-32 rounded-sm bg-slate-100" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-md border border-[#DCE1E8]/70 bg-[#F7F8FA] p-4 space-y-2"
          >
            <div className="h-3.5 w-24 rounded-sm bg-slate-200" />
            <div className="h-7 w-16 rounded-sm bg-slate-200" />
            <div className="h-3.5 w-28 rounded-sm bg-slate-100" />
          </div>
        ))}
      </div>
    </section>
  );
}

export async function DashboardAnalyticsWidget() {
  const result = await getDashboardAnalyticsSummary();

  if (result.migrationRequired) {
    return (
      <section className="bg-white rounded-md border border-amber-200 bg-amber-50/40 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-9 w-9 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Database className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#0F2036]">
                إحصاءات زوار الموقع
              </h2>
              <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                {ANALYTICS_MIGRATION_REQUIRED_MESSAGE}
              </p>
            </div>
          </div>
          <Link
            href="/admin/analytics"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#DCE1E8] bg-white px-4 py-2 text-xs font-semibold text-[#244976] hover:bg-[#F7F8FA] transition-colors duration-200 shrink-0"
          >
            <span>فتح صفحة الإحصاءات</span>
            <ChevronLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    );
  }

  if (result.error || !result.data) {
    return (
      <section className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-4 w-4 text-[#244976]" />
            <h2 className="text-sm font-bold text-[#0F2036]">
              إحصاءات زوار الموقع
            </h2>
          </div>
          <Link
            href="/admin/analytics"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#244976] hover:text-[#1B385C]"
          >
            <span>عرض التفاصيل</span>
            <ChevronLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
        <p className="text-xs text-slate-600 mt-3">
          تعذّر تحميل إحصاءات الزيارات مؤقتًا. يمكنك المحاولة لاحقًا أو فتح صفحة
          الإحصاءات.
        </p>
      </section>
    );
  }

  const data = result.data;

  return (
    <section className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#DCE1E8]/80 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-[#244976]/10 flex items-center justify-center text-[#244976] shrink-0">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0F2036]">
              إحصاءات زوار الموقع
            </h2>
            <p className="text-xs text-slate-500">
              تتبع مدمج بدون كوكيز تتبع أو تخزين عناوين IP
            </p>
          </div>
        </div>

        <Link
          href="/admin/analytics"
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3.5 py-1.5 text-xs font-semibold text-[#244976] hover:bg-[#244976] hover:text-white hover:border-[#244976] transition-colors duration-200 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
        >
          <span>عرض التقرير التفصيلي</span>
          <ChevronLeft className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 3 Compact Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-md border border-[#DCE1E8]/80 bg-[#F7F8FA] p-4">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
            <span>زيارات اليوم</span>
            <Eye className="h-4 w-4 text-[#244976]" />
          </div>
          <p className="text-2xl font-bold text-[#0F2036] tabular-nums">
            {data.todayPageviews.toLocaleString("en-US")}
          </p>
          <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-cyan-700 shrink-0" />
            <span>{formatVisitorsCountAr(data.todayUniqueVisitors)} اليوم</span>
          </p>
        </div>

        <div className="rounded-md border border-[#DCE1E8]/80 bg-[#F7F8FA] p-4">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
            <span>آخر 7 أيام</span>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="text-2xl font-bold text-[#0F2036] tabular-nums">
            {data.last7Pageviews.toLocaleString("en-US")}
          </p>
          <div className="mt-1">
            <DeltaPill delta={data.weekDelta} />
          </div>
        </div>

        <div className="rounded-md border border-[#DCE1E8]/80 bg-[#F7F8FA] p-4">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
            <span>آخر 30 يومًا</span>
            <Users className="h-4 w-4 text-cyan-700" />
          </div>
          <p className="text-2xl font-bold text-[#0F2036] tabular-nums">
            {data.last30Pageviews.toLocaleString("en-US")}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {formatVisitorsCountAr(data.last30UniqueVisitors)} (مجموع يومي)
          </p>
        </div>
      </div>

      {/* Sparkline + Top 5 Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4 pt-4 border-t border-[#DCE1E8]/70">
        <div className="lg:col-span-1 flex flex-col justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#0F2036]">
              نشاط آخر 14 يومًا
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              إجمالي الصفحات المشاهَدة يوميًا
            </p>
          </div>
          <MiniVisitsSparkline data={data.sparkline14} />
        </div>

        <div className="lg:col-span-2">
          <p className="text-xs font-semibold text-[#0F2036] mb-2">
            أكثر الصفحات زيارة (آخر 30 يومًا)
          </p>
          {data.topPages.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              لا توجد زيارات مسجّلة بعد. ستظهر الصفحات تلقائيًا بمجرد دخول الزوار
              إلى الموقع العام.
            </p>
          ) : (
            <ul className="divide-y divide-[#DCE1E8]/60">
              {data.topPages.map((page) => (
                <li
                  key={page.path}
                  className="py-1.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="font-semibold text-[#0F2036] truncate">
                      {page.labelAr}
                    </span>
                    <span
                      dir="ltr"
                      className="hidden sm:inline font-mono text-slate-500 truncate"
                    >
                      {page.path}
                    </span>
                  </div>
                  <span className="text-slate-700 font-semibold tabular-nums shrink-0">
                    {formatVisitsCountAr(page.pageviews)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
