import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle, ChevronLeft } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getDashboardData } from "@/lib/supabase/admin-dashboard-insights";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { DashboardKpiGrid } from "@/components/admin/DashboardKpiGrid";
import {
  DashboardAnalyticsWidget,
  DashboardAnalyticsWidgetSkeleton,
} from "@/components/admin/DashboardAnalyticsWidget";
import { SectorDonutChart } from "@/components/admin/SectorDonutChart";
import { RecentRequestsTable } from "@/components/admin/RecentRequestsTable";
import { DashboardBottomSections } from "@/components/admin/DashboardBottomSections";
import { formatOverdueAlertTextAr } from "@/components/admin/admin-formatters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة المؤشرات | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const { stats, insights } = await getDashboardData(admin);

  return (
    <div>
      <AdminHeader
        title="لوحة المؤشرات العامة"
        admin={admin}
        greetingMode
        newRequestsCount={stats.newCount}
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        {/* Conditional Attention Banner (>24h unprocessed new requests only) */}
        {insights.overdueNewCount > 0 && (
          <div
            role="status"
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-amber-950 shadow-xs"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-amber-950">
                  يحتاج انتباهك
                </p>
                <p className="text-xs text-amber-900 mt-0.5">
                  {formatOverdueAlertTextAr(insights.overdueNewCount)}
                </p>
              </div>
            </div>

            <Link
              href="/admin/requests?status=new"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[#244976] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B385C] transition-colors duration-200 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
            >
              <span>مراجعة الطلبات الجديدة</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* 4 Summary Cards with count-up, 14-day sparklines, and weekly trend */}
        <DashboardKpiGrid stats={stats} insights={insights} />

        {/* Built-in Visitor Analytics Summary (streamed via Suspense) */}
        <Suspense fallback={<DashboardAnalyticsWidgetSkeleton />}>
          <DashboardAnalyticsWidget />
        </Suspense>

        {/* Sector Donut + Recent Requests Table */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SectorDonutChart stats={stats} fetchedAt={insights.fetchedAt} />
          <RecentRequestsTable
            requests={stats.recentRequests}
            referenceNow={insights.fetchedAt}
          />
        </div>

        {/* Quick Actions + Recent Activity Timeline */}
        <DashboardBottomSections
          recentActivity={insights.recentActivity}
          referenceNow={insights.fetchedAt}
        />
      </div>
    </div>
  );
}
