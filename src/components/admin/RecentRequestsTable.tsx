"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, Inbox } from "lucide-react";
import {
  SECTOR_META,
  STATUS_META,
  formatGregorianDateAr,
  formatRelativeTimeAr,
  getCustomerInitial,
} from "@/components/admin/admin-formatters";

interface RecentRequestRow {
  id: string;
  request_number: string;
  customer_name: string;
  company_name?: string | null;
  service_category: string;
  status: string;
  created_at: string;
}

export function RecentRequestsTable({
  requests,
  referenceNow,
}: {
  requests: RecentRequestRow[];
  referenceNow: string;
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

  return (
    <div className="lg:col-span-2 bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DCE1E8]/80 mb-4">
        <div>
          <h2 className="text-sm font-bold text-[#0F2036]">
            أحدث الطلبات المستلمة
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            أحدث الطلبات المسجلة في النظام
          </p>
        </div>
        <Link
          href="/admin/requests"
          className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 px-2 py-1 rounded-sm text-xs font-semibold text-[#244976] hover:text-[#1B385C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
        >
          <span>عرض جميع الطلبات</span>
          <ArrowRight className="h-3.5 w-3.5 rotate-180" />
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="h-12 w-12 rounded-full bg-[#F7F8FA] border border-[#DCE1E8] flex items-center justify-center text-slate-400 mb-3">
            <Inbox className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-[#0F2036]">
            لا توجد طلبات مسجلة حاليًا
          </p>
          <p className="text-xs text-slate-600 mt-1">
            ستظهر أحدث الطلبات الواردة من الموقع هنا فور استلامها
          </p>
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[#DCE1E8] text-slate-600 font-semibold">
                  <th className="pb-2.5 ps-2 font-semibold">رقم الطلب</th>
                  <th className="pb-2.5 font-semibold">العميل</th>
                  <th className="pb-2.5 font-semibold">القطاع</th>
                  <th className="pb-2.5 font-semibold">الوقت</th>
                  <th className="pb-2.5 font-semibold">الحالة</th>
                  <th className="pb-2.5 pe-2 font-semibold text-left">
                    الإجراء
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => {
                  const sector = SECTOR_META[req.service_category] || {
                    ar: req.service_category,
                    dotClass: "bg-slate-400",
                    colorHex: "#94A3B8",
                  };
                  const status = STATUS_META[req.status] || {
                    ar: req.status,
                    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
                    dotClass: "bg-slate-500",
                  };
                  const relativeTime = formatRelativeTimeAr(
                    req.created_at,
                    referenceNowMs
                  );
                  const fullDate = formatGregorianDateAr(req.created_at, {
                    includeTime: true,
                  });
                  const initial = getCustomerInitial(req.customer_name);

                  return (
                    <tr
                      key={req.id}
                      onClick={(e) => handleRowClick(e, req.id)}
                      className="hover:bg-[#F7F8FA] transition-colors duration-150 cursor-pointer group"
                    >
                      <td className="py-3 ps-2 font-mono font-semibold text-[#0F2036] whitespace-nowrap">
                        <span dir="ltr">{req.request_number}</span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className="h-7 w-7 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] font-bold text-xs flex items-center justify-center shrink-0"
                          >
                            {initial}
                          </span>
                          <span className="text-[#0F2036] font-medium truncate max-w-[150px]">
                            {req.customer_name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full shrink-0 ${sector.dotClass}`}
                          />
                          <span>{sector.ar}</span>
                        </span>
                      </td>
                      <td className="py-3 text-slate-600 whitespace-nowrap">
                        <span title={fullDate}>{relativeTime}</span>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${status.badgeClass}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full shrink-0 ${status.dotClass}`}
                          />
                          <span>{status.ar}</span>
                        </span>
                      </td>
                      <td className="py-3 pe-2 text-left whitespace-nowrap">
                        <Link
                          href={`/admin/requests/${req.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#244976] group-hover:text-[#1B385C] group-hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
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

          {/* Mobile Stacked Cards (< md) */}
          <div className="md:hidden space-y-3">
            {requests.map((req) => {
              const sector = SECTOR_META[req.service_category] || {
                ar: req.service_category,
                dotClass: "bg-slate-400",
                colorHex: "#94A3B8",
              };
              const status = STATUS_META[req.status] || {
                ar: req.status,
                badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
                dotClass: "bg-slate-500",
              };
              const relativeTime = formatRelativeTimeAr(req.created_at);
              const fullDate = formatGregorianDateAr(req.created_at, {
                includeTime: true,
              });
              const initial = getCustomerInitial(req.customer_name);

              return (
                <div
                  key={req.id}
                  onClick={(e) => handleRowClick(e, req.id)}
                  className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA]/60 p-3.5 hover:bg-[#F7F8FA] transition-colors duration-150 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className="font-mono text-xs font-bold text-[#0F2036]"
                    >
                      {req.request_number}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${status.badgeClass}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full shrink-0 ${status.dotClass}`}
                      />
                      <span>{status.ar}</span>
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-8 w-8 rounded-full bg-[#EEF3F8] border border-[#DCE1E8] text-[#244976] font-bold text-xs flex items-center justify-center shrink-0"
                    >
                      {initial}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#0F2036] truncate">
                        {req.customer_name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-600">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full shrink-0 ${sector.dotClass}`}
                        />
                        <span className="truncate">{sector.ar}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#DCE1E8]/80 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-600" title={fullDate}>
                      {relativeTime}
                    </span>
                    <Link
                      href={`/admin/requests/${req.id}`}
                      className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[#244976] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
                    >
                      <span>التفاصيل</span>
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
