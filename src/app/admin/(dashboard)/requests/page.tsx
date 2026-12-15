import Link from "next/link";
import type { Metadata } from "next";
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getRequestsList } from "@/lib/supabase/admin-queries";
import {
  PHASE_B_MIGRATION_REQUIRED_MESSAGE,
  getRequestsTabCounts,
} from "@/lib/supabase/admin-phase-b";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { RequestsFilterBar } from "@/components/admin/RequestsFilterBar";
import { RequestsListTable } from "@/components/admin/RequestsListTable";
import { formatRequestsCountAr } from "@/components/admin/admin-formatters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة طلبات الخدمات | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
    category?: string;
    sort?: "newest" | "oldest";
    archived?: string;
  }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;

  const page = parseInt(params.page || "1", 10) || 1;
  const search = params.search || "";
  const isArchivedView = params.archived === "1";
  const status = isArchivedView ? "all" : params.status || "all";
  const category = params.category || "all";
  const sort = params.sort === "oldest" ? "oldest" : "newest";

  const [listResult, tabCounts] = await Promise.all([
    getRequestsList({
      page,
      limit: 10,
      search,
      status,
      category,
      sort,
      archived: isArchivedView,
    }),
    getRequestsTabCounts(),
  ]);

  const {
    requests,
    totalCount,
    totalPages,
    currentPage,
    archiveMigrationRequired,
  } = listResult;

  const referenceNow = new Date().toISOString();
  const hasActiveFilters =
    Boolean(search.trim()) ||
    isArchivedView ||
    status !== "all" ||
    category !== "all" ||
    sort !== "newest";

  function buildPageHref(targetPage: number): string {
    const qs = new URLSearchParams();
    qs.set("page", String(targetPage));
    if (search) qs.set("search", search);
    if (isArchivedView) {
      qs.set("archived", "1");
    } else if (status && status !== "all") {
      qs.set("status", status);
    }
    if (category && category !== "all") qs.set("category", category);
    if (sort === "oldest") qs.set("sort", "oldest");
    return `/admin/requests?${qs.toString()}`;
  }

  return (
    <div>
      <AdminHeader
        title="إدارة طلبات الخدمات"
        subtitle={`${formatRequestsCountAr(totalCount)} · صفحة ${currentPage} من ${totalPages}`}
        admin={admin}
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <RequestsFilterBar counts={tabCounts} />

        {isArchivedView && archiveMigrationRequired && (
          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 shadow-xs"
          >
            <AlertCircle className="h-4 w-4 text-amber-700 shrink-0" />
            <span>
              <strong>{PHASE_B_MIGRATION_REQUIRED_MESSAGE}:</strong> ميزة عرض
              الطلبات المؤرشفة تتطلب تطبيق تحديث قاعدة البيانات (`admin_phase_b.sql`).
            </span>
          </div>
        )}

        <RequestsListTable
          requests={requests}
          referenceNow={referenceNow}
          isArchivedView={isArchivedView}
          hasActiveFilters={hasActiveFilters}
        />

        {/* Pagination Toolbar */}
        {totalPages > 1 && (
          <div className="mt-4 bg-white rounded-md border border-[#DCE1E8] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 shadow-xs">
            <span>
              عرض صفحة{" "}
              <strong className="text-[#0F2036] font-mono tabular-nums">
                {currentPage}
              </strong>{" "}
              من{" "}
              <strong className="text-[#0F2036] font-mono tabular-nums">
                {totalPages}
              </strong>
            </span>

            <div className="flex items-center gap-2">
              {currentPage > 1 ? (
                <Link
                  href={buildPageHref(currentPage - 1)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-[#0F2036] font-semibold transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>السابق</span>
                </Link>
              ) : (
                <span className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] text-slate-400 cursor-not-allowed">
                  <ChevronRight className="h-4 w-4" />
                  <span>السابق</span>
                </span>
              )}

              {currentPage < totalPages ? (
                <Link
                  href={buildPageHref(currentPage + 1)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-[#0F2036] font-semibold transition-colors"
                >
                  <span>التالي</span>
                  <ChevronLeft className="h-4 w-4" />
                </Link>
              ) : (
                <span className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] text-slate-400 cursor-not-allowed">
                  <span>التالي</span>
                  <ChevronLeft className="h-4 w-4" />
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
