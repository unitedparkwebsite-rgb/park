import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getRequestsList } from "@/lib/supabase/admin-queries";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { RequestsFilterBar } from "@/components/admin/RequestsFilterBar";
import {
  Inbox,
  ChevronLeft,
  ChevronRight,
  Eye,
  Building2,
  Calendar,
  FileSpreadsheet,
} from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة طلبات الخدمات | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

const SECTOR_META: Record<string, { ar: string; badge: string }> = {
  "park-pumps": {
    ar: "بارك للمضخات",
    badge: "bg-cyan-50 text-cyan-800 border-cyan-200",
  },
  "park-contracting": {
    ar: "بارك للمقاولات",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
  },
  "park-real-estate": {
    ar: "بارك للعقار",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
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
  }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;

  const page = parseInt(params.page || "1", 10) || 1;
  const search = params.search || "";
  const status = params.status || "all";
  const category = params.category || "all";
  const sort = params.sort || "newest";

  const { requests, totalCount, totalPages, currentPage } = await getRequestsList({
    page,
    limit: 10,
    search,
    status,
    category,
    sort,
  });

  return (
    <div>
      <AdminHeader
        title="إدارة طلبات الخدمات"
        subtitle={`إجمالي ${totalCount} طلب مسجل · صفحة ${currentPage} من ${totalPages}`}
        admin={admin}
      />

      <div className="p-6 max-w-7xl mx-auto">
        {/* Search & Filter Toolbar */}
        <RequestsFilterBar />

        {/* Requests Table / Cards */}
        {requests.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
            <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-3">
              <Inbox className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">لا توجد طلبات تطابق معايير البحث</h3>
            <p className="text-xs text-slate-500 mt-1">
              جرب تغيير كلمات البحث أو إعادة تعيين الفلاتر لعرض الطلبات
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-3.5 px-4">رقم الطلب المرجعي</th>
                    <th className="py-3.5 px-4">العميل / الشركة</th>
                    <th className="py-3.5 px-4">القطاع المطلوب</th>
                    <th className="py-3.5 px-4">تاريخ الاستلام</th>
                    <th className="py-3.5 px-4">الحالة</th>
                    <th className="py-3.5 px-4 text-left">الإجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((r) => {
                    const sector = SECTOR_META[r.service_category] || {
                      ar: r.service_category,
                      badge: "bg-slate-100 text-slate-700 border-slate-200",
                    };
                    const formattedDate = new Date(r.created_at).toLocaleDateString("ar-SA", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#244976]">
                          {r.request_number}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{r.customer_name}</p>
                          {r.company_name && (
                            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Building2 className="h-3 w-3 text-slate-400" />
                              <span>{r.company_name}</span>
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold border ${sector.badge}`}
                          >
                            {sector.ar}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                          {formattedDate}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                              r.status === "new"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : r.status === "in_progress"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-blue-50 text-blue-700 border border-blue-200"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                r.status === "new"
                                  ? "bg-emerald-500"
                                  : r.status === "in_progress"
                                  ? "bg-amber-500"
                                  : "bg-blue-600"
                              }`}
                            />
                            {r.status === "new" && "جديد"}
                            {r.status === "in_progress" && "قيد المعالجة"}
                            {r.status === "completed" && "مكتمل"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-left">
                          <a
                            href={`/admin/requests/${r.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B3556] transition-colors shadow-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>عرض التفاصيل</span>
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden divide-y divide-slate-100">
              {requests.map((r) => {
                const sector = SECTOR_META[r.service_category] || {
                  ar: r.service_category,
                  badge: "bg-slate-100 text-slate-700 border-slate-200",
                };
                const formattedDate = new Date(r.created_at).toLocaleDateString("ar-SA", {
                  month: "short",
                  day: "numeric",
                });

                return (
                  <div key={r.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-[#244976]">
                        {r.request_number}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === "new"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : r.status === "in_progress"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-blue-50 text-blue-700 border border-blue-200"
                        }`}
                      >
                        {r.status === "new" && "جديد"}
                        {r.status === "in_progress" && "قيد المعالجة"}
                        {r.status === "completed" && "مكتمل"}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-900">{r.customer_name}</p>
                      {r.company_name && (
                        <p className="text-xs text-slate-500 mt-0.5">{r.company_name}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${sector.badge}`}
                      >
                        {sector.ar}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">{formattedDate}</span>
                    </div>

                    <div className="pt-2">
                      <a
                        href={`/admin/requests/${r.id}`}
                        className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-[#244976] hover:text-white active:scale-[0.98] transition-all"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>فتح تفاصيل الطلب</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Toolbar */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 bg-slate-50/70 border-t border-slate-200 text-xs text-slate-600">
                <span>
                  عرض صفحة <strong className="text-slate-900">{currentPage}</strong> من{" "}
                  <strong className="text-slate-900">{totalPages}</strong>
                </span>

                <div className="flex items-center gap-2">
                  {currentPage > 1 ? (
                    <a
                      href={`/admin/requests?page=${currentPage - 1}&search=${encodeURIComponent(
                        search
                      )}&status=${status}&category=${category}&sort=${sort}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition-colors"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                      <span>السابق</span>
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed">
                      <ChevronRight className="h-3.5 w-3.5" />
                      <span>السابق</span>
                    </span>
                  )}

                  {currentPage < totalPages ? (
                    <a
                      href={`/admin/requests?page=${currentPage + 1}&search=${encodeURIComponent(
                        search
                      )}&status=${status}&category=${category}&sort=${sort}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition-colors"
                    >
                      <span>التالي</span>
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed">
                      <span>التالي</span>
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
