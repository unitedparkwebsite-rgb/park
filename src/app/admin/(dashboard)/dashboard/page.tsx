import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getDashboardStats } from "@/lib/supabase/admin-queries";
import { AdminHeader } from "@/components/admin/AdminHeader";
import {
  Inbox,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Building2,
  Wrench,
  Home,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة المؤشرات | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

const SECTOR_LABELS: Record<string, { ar: string; en: string; icon: any; color: string }> = {
  "park-pumps": {
    ar: "بارك للمضخات",
    en: "Park Pumps",
    icon: Wrench,
    color: "text-cyan-700 bg-cyan-50 border-cyan-200",
  },
  "park-contracting": {
    ar: "بارك للمقاولات",
    en: "Park Contracting",
    icon: Building2,
    color: "text-amber-700 bg-amber-50 border-amber-200",
  },
  "park-real-estate": {
    ar: "بارك للعقار",
    en: "Park Real Estate",
    icon: Home,
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
};

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const stats = await getDashboardStats();

  const total = stats.total || 0;
  const pumpsPct = total > 0 ? Math.round((stats.sectors.pumps / total) * 100) : 0;
  const contractingPct = total > 0 ? Math.round((stats.sectors.contracting / total) * 100) : 0;
  const realEstatePct = total > 0 ? Math.round((stats.sectors.realEstate / total) * 100) : 0;

  return (
    <div>
      <AdminHeader
        title="لوحة المؤشرات العامة"
        subtitle="ملخص فوري لطلبات الخدمات والتوزيع القطاعي من قاعدة البيانات الحية"
        admin={admin}
      />

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* 4 Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500">إجمالي الطلبات</span>
              <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
                <Inbox className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 font-mono">{stats.total}</p>
            <p className="text-[11px] text-slate-400 mt-1">جميع الطلبات المسجلة في النظام</p>
          </div>

          {/* 2. New */}
          <div className="bg-white rounded-xl border border-emerald-200 p-5 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-1 bg-emerald-500" />
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-emerald-800">طلبات جديدة</span>
              <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                <AlertCircle className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-emerald-700 font-mono">{stats.newCount}</p>
            <p className="text-[11px] text-emerald-600/80 mt-1">بانتظار المعالجة والتوزيع</p>
          </div>

          {/* 3. In Progress */}
          <div className="bg-white rounded-xl border border-amber-200 p-5 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-1 bg-amber-500" />
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-amber-800">قيد المعالجة</span>
              <div className="h-8 w-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-amber-700 font-mono">{stats.inProgressCount}</p>
            <p className="text-[11px] text-amber-600/80 mt-1">جاري إعداد عروض الأسعار</p>
          </div>

          {/* 4. Completed */}
          <div className="bg-white rounded-xl border border-blue-200 p-5 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 left-0 h-1 bg-[#244976]" />
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-blue-900">طلبات مكتملة</span>
              <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-[#244976]">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-[#244976] font-mono">{stats.completedCount}</p>
            <p className="text-[11px] text-blue-600/80 mt-1">تم إنجازها وتقديم العرض</p>
          </div>
        </div>

        {/* Sector Distribution + Quick Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sector Breakdown */}
          <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-sm font-bold text-slate-900">توزيع الطلبات حسب القطاع</h2>
              <TrendingUp className="h-4 w-4 text-slate-400" />
            </div>

            <div className="space-y-4">
              {/* Park Pumps */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Wrench className="h-3.5 w-3.5 text-cyan-600" />
                    بارك للمضخات
                  </span>
                  <span className="font-mono text-slate-500">
                    {stats.sectors.pumps} ({pumpsPct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-cyan-600 rounded-full transition-all duration-500"
                    style={{ width: `${pumpsPct}%` }}
                  />
                </div>
              </div>

              {/* Park Contracting */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-amber-600" />
                    بارك للمقاولات
                  </span>
                  <span className="font-mono text-slate-500">
                    {stats.sectors.contracting} ({contractingPct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${contractingPct}%` }}
                  />
                </div>
              </div>

              {/* Park Real Estate */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Home className="h-3.5 w-3.5 text-emerald-600" />
                    بارك للعقار
                  </span>
                  <span className="font-mono text-slate-500">
                    {stats.sectors.realEstate} ({realEstatePct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                    style={{ width: `${realEstatePct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 text-[11px] text-slate-400 leading-relaxed">
              يتم احتساب النسب لحظيًا ومباشرة من قاعدة بيانات PostgreSQL.
            </div>
          </div>

          {/* Recent Requests Table */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">أحدث الطلبات المستلمة</h2>
                <p className="text-[11px] text-slate-400">آخر 5 طلبات مسجلة في النظام</p>
              </div>
              <a
                href="/admin/requests"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#244976] hover:text-[#1B3556] transition-colors"
              >
                <span>عرض جميع الطلبات</span>
                <ArrowRight className="h-3.5 w-3.5 rotate-180" />
              </a>
            </div>

            {stats.recentRequests.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                لا توجد طلبات مسجلة حالياً
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 font-medium">
                      <th className="pb-2.5 font-semibold">رقم الطلب</th>
                      <th className="pb-2.5 font-semibold">العميل</th>
                      <th className="pb-2.5 font-semibold">القطاع</th>
                      <th className="pb-2.5 font-semibold">التاريخ</th>
                      <th className="pb-2.5 font-semibold">الحالة</th>
                      <th className="pb-2.5 font-semibold text-left">الإجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.recentRequests.map((req) => {
                      const sector = SECTOR_LABELS[req.service_category] || {
                        ar: req.service_category,
                        color: "bg-slate-100 text-slate-700",
                      };
                      const formattedDate = new Date(req.created_at).toLocaleDateString("ar-SA", {
                        month: "numeric",
                        day: "numeric",
                      });

                      return (
                        <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 font-mono font-semibold text-slate-900">
                            {req.request_number}
                          </td>
                          <td className="py-3 text-slate-800 font-medium truncate max-w-[140px]">
                            {req.customer_name}
                          </td>
                          <td className="py-3">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${sector.color}`}
                            >
                              {sector.ar}
                            </span>
                          </td>
                          <td className="py-3 text-slate-500 font-mono text-[11px]">
                            {formattedDate}
                          </td>
                          <td className="py-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                req.status === "new"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : req.status === "in_progress"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                                  : "bg-blue-50 text-blue-700 border border-blue-200"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  req.status === "new"
                                    ? "bg-emerald-500"
                                    : req.status === "in_progress"
                                    ? "bg-amber-500"
                                    : "bg-blue-600"
                                }`}
                              />
                              {req.status === "new" && "جديد"}
                              {req.status === "in_progress" && "قيد المعالجة"}
                              {req.status === "completed" && "مكتمل"}
                            </span>
                          </td>
                          <td className="py-3 text-left">
                            <a
                              href={`/admin/requests/${req.id}`}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#244976] hover:underline"
                            >
                              <span>التفاصيل</span>
                              <ChevronLeft className="h-3 w-3" />
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
