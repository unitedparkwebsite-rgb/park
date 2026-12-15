"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, Building2, ChevronLeft, Inbox, RotateCcw } from "lucide-react";
import type { ServiceRequestRecord } from "@/lib/supabase/admin-queries";
import {
  SECTOR_META,
  STATUS_META,
  formatGregorianDateAr,
  formatRelativeTimeAr,
  getCustomerInitial,
} from "@/components/admin/admin-formatters";

export function RequestsListTable({
  requests,
  referenceNow,
  isArchivedView,
  hasActiveFilters,
}: {
  requests: ServiceRequestRecord[];
  referenceNow: string;
  isArchivedView: boolean;
  hasActiveFilters: boolean;
}) {
  const router = useRouter();
  const parsedRefMs = new Date(referenceNow).getTime();
  const referenceNowMs = Number.isNaN(parsedRefMs) ? Date.now() : parsedRefMs;

  const handleRowClick = (
    e: React.MouseEvent<HTMLElement>,
    requestId: string
  ) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button")) return;
    router.push(`/admin/requests/${requestId}`);
  };

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-md border border-[#DCE1E8] p-12 text-center shadow-xs">
        <div className="h-14 w-14 rounded-full bg-[#F7F8FA] border border-[#DCE1E8] flex items-center justify-center text-[#244976]/60 mx-auto mb-4">
          {isArchivedView ? (
            <Archive className="h-6 w-6" />
          ) : (
            <Inbox className="h-6 w-6" />
          )}
        </div>
        <h2 className="text-sm font-bold text-[#0F2036]">
          {isArchivedView
            ? "لا توجد طلبات مؤرشفة حاليًا"
            : hasActiveFilters
            ? "لا توجد طلبات تطابق معايير البحث"
            : "لا توجد طلبات مسجلة حاليًا"}
        </h2>
        <p className="text-xs text-slate-600 mt-1.5 max-w-md mx-auto leading-relaxed">
          {isArchivedView
            ? "عند أرشفة أي طلب من صفحة تفاصيله سيظهر هنا ويمكن استعادته في أي وقت."
            : hasActiveFilters
            ? "جرّب تعديل كلمات البحث أو تغيير شريحة الحالة أو القطاع لعرض النتائج."
            : "ستظهر الطلبات الواردة من نموذج الموقع الرسمي هنا فور استلامها."}
        </p>

        {hasActiveFilters && (
          <div className="mt-5">
            <Link
              href="/admin/requests"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] hover:bg-[#EEF3F8] text-xs font-semibold text-[#244976] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إعادة تعيين الفلاتر</span>
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-md border border-[#DCE1E8] shadow-xs overflow-hidden">
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-[#F7F8FA] border-b border-[#DCE1E8] text-slate-600 font-semibold">
            <tr>
              <th className="py-3.5 px-4 whitespace-nowrap">رقم الطلب</th>
              <th className="py-3.5 px-4">العميل والشركة</th>
              <th className="py-3.5 px-4 whitespace-nowrap">القطاع</th>
              <th className="py-3.5 px-4 whitespace-nowrap">الحالة</th>
              <th className="py-3.5 px-4 whitespace-nowrap">الوقت</th>
              <th className="py-3.5 px-4 text-left whitespace-nowrap">
                الإجراء
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((r) => {
              const sector = SECTOR_META[r.service_category] || {
                ar: r.service_category,
                dotClass: "bg-slate-400",
                colorHex: "#94A3B8",
              };
              const status = STATUS_META[r.status] || {
                ar: r.status,
                badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
                dotClass: "bg-slate-500",
              };
              const relativeTime = formatRelativeTimeAr(
                r.created_at,
                referenceNowMs
              );
              const fullDate = formatGregorianDateAr(r.created_at, {
                includeTime: true,
              });
              const initial = getCustomerInitial(r.customer_name);

              return (
                <tr
                  key={r.id}
                  onClick={(e) => handleRowClick(e, r.id)}
                  className="hover:bg-[#F7F8FA] transition-colors duration-150 motion-reduce:transition-none cursor-pointer group"
                >
                  <td className="py-3.5 px-4 font-mono font-bold text-[#244976] whitespace-nowrap align-top">
                    <span dir="ltr">{r.request_number}</span>
                  </td>

                  <td className="py-3.5 px-4 max-w-[340px]">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-8 w-8 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5"
                      >
                        {initial}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-bold text-[#0F2036] truncate">
                          {r.customer_name}
                        </p>
                        {r.company_name && (
                          <p className="text-xs text-slate-600 flex items-center gap-1 truncate">
                            <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{r.company_name}</span>
                          </p>
                        )}
                        {r.message && (
                          <p className="text-xs text-slate-500 line-clamp-1">
                            {r.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap align-top">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#0F2036]">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full shrink-0 ${sector.dotClass}`}
                      />
                      <span>{sector.ar}</span>
                    </span>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap align-top">
                    <div className="inline-flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${status.badgeClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full shrink-0 ${status.dotClass}`}
                        />
                        <span>{status.ar}</span>
                      </span>
                      {r.archived_at && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-[#DCE1E8]">
                          <Archive className="h-3 w-3 text-slate-500" />
                          <span>مؤرشف</span>
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap align-top">
                    <span title={fullDate}>{relativeTime}</span>
                  </td>

                  <td className="py-3.5 px-4 text-left whitespace-nowrap align-top">
                    <Link
                      href={`/admin/requests/${r.id}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B385C] transition-colors duration-150 motion-reduce:transition-none shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
                    >
                      <span>التفاصيل</span>
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card View (< md) */}
      <div className="md:hidden divide-y divide-[#DCE1E8]">
        {requests.map((r) => {
          const sector = SECTOR_META[r.service_category] || {
            ar: r.service_category,
            dotClass: "bg-slate-400",
            colorHex: "#94A3B8",
          };
          const status = STATUS_META[r.status] || {
            ar: r.status,
            badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
            dotClass: "bg-slate-500",
          };
          const relativeTime = formatRelativeTimeAr(
            r.created_at,
            referenceNowMs
          );
          const fullDate = formatGregorianDateAr(r.created_at, {
            includeTime: true,
          });
          const initial = getCustomerInitial(r.customer_name);

          return (
            <div
              key={r.id}
              onClick={(e) => handleRowClick(e, r.id)}
              className="p-4 space-y-3 hover:bg-[#F7F8FA] transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  dir="ltr"
                  className="font-mono font-bold text-xs text-[#244976]"
                >
                  {r.request_number}
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${status.badgeClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full shrink-0 ${status.dotClass}`}
                    />
                    <span>{status.ar}</span>
                  </span>
                  {r.archived_at && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-[#DCE1E8]">
                      مؤرشف
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className="h-8 w-8 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] font-bold text-xs flex items-center justify-center shrink-0"
                >
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F2036] truncate">
                    {r.customer_name}
                  </p>
                  {r.company_name && (
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      {r.company_name}
                    </p>
                  )}
                </div>
              </div>

              {r.message && (
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {r.message}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 text-xs pt-1">
                <span className="inline-flex items-center gap-2 font-medium text-[#0F2036]">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full shrink-0 ${sector.dotClass}`}
                  />
                  <span>{sector.ar}</span>
                </span>
                <span className="text-xs text-slate-600" title={fullDate}>
                  {relativeTime}
                </span>
              </div>

              <div className="pt-1">
                <Link
                  href={`/admin/requests/${r.id}`}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-md text-xs font-semibold bg-[#F7F8FA] border border-[#DCE1E8] text-[#0F2036] hover:bg-[#244976] hover:text-white hover:border-[#244976] transition-colors duration-150 motion-reduce:transition-none"
                >
                  <span>عرض تفاصيل الطلب</span>
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
