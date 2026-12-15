import Link from "next/link";
import {
  Activity,
  ChevronLeft,
  ExternalLink,
  Inbox,
  ListChecks,
  Sparkles,
} from "lucide-react";
import type { ActivityEvent } from "@/lib/supabase/admin-dashboard-insights";
import {
  SECTOR_META,
  STATUS_META,
  formatGregorianDateAr,
  formatRelativeTimeAr,
} from "@/components/admin/admin-formatters";

export function DashboardBottomSections({
  recentActivity,
  referenceNow,
}: {
  recentActivity: ActivityEvent[];
  referenceNow: string;
}) {
  const referenceNowMs = new Date(referenceNow).getTime();
  const quickActions = [
    {
      href: "/admin/requests?status=new",
      title: "عرض الطلبات الجديدة",
      desc: "مراجعة الطلبات الواردة بانتظار التوزيع والمعالجة",
      icon: Sparkles,
      external: false,
      accentClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      href: "/admin/requests",
      title: "عرض كل الطلبات",
      desc: "تصفح السجل الكامل والبحث والفلترة حسب القطاع",
      icon: ListChecks,
      external: false,
      accentClass: "bg-[#EEF3F8] text-[#244976] border-[#DCE1E8]",
    },
    {
      href: "/ar",
      title: "فتح الموقع العام",
      desc: "معاينة البوابة الرسمية ونموذج طلب الخدمة",
      icon: ExternalLink,
      external: true,
      accentClass: "bg-slate-100 text-[#0F2036] border-[#DCE1E8]",
    },
  ];

  const hasActivity = recentActivity.length > 0;

  return (
    <div
      className={`grid grid-cols-1 gap-6 ${
        hasActivity ? "lg:grid-cols-3" : ""
      }`}
    >
      {/* Quick Actions */}
      <section
        aria-label="إجراءات سريعة"
        className={`bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs ${
          hasActivity ? "lg:col-span-1" : ""
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#DCE1E8]/80 mb-4">
          <h2 className="text-sm font-bold text-[#0F2036]">إجراءات سريعة</h2>
          <Inbox className="h-4 w-4 text-[#244976]" />
        </div>

        <div className="space-y-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const content = (
              <div className="flex min-h-[44px] items-center justify-between gap-3 rounded-md border border-[#DCE1E8] bg-[#F7F8FA]/60 p-3.5 transition-all duration-200 hover:border-[#244976]/50 hover:bg-[#F7F8FA] hover:shadow-xs group">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-9 w-9 rounded-md border flex items-center justify-center shrink-0 ${action.accentClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F2036] group-hover:text-[#244976] transition-colors">
                      {action.title}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                      {action.desc}
                    </p>
                  </div>
                </div>
                <ChevronLeft className="h-4 w-4 text-slate-400 group-hover:text-[#244976] shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none" />
              </div>
            );

            if (action.external) {
              return (
                <a
                  key={action.href}
                  href={action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
                >
                  {content}
                </a>
              );
            }

            return (
              <Link
                key={action.href}
                href={action.href}
                className="block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
              >
                {content}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Activity Timeline (shown only when real events exist) */}
      {hasActivity && (
        <section
          aria-label="آخر النشاط"
          className="lg:col-span-2 bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#DCE1E8]/80 mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#0F2036]">آخر النشاط</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                أحدث الطلبات الواردة وتغييرات الحالة المسجلة
              </p>
            </div>
            <Activity className="h-4 w-4 text-[#244976]" />
          </div>

          <ol className="relative space-y-4 border-s-2 border-[#DCE1E8] ms-2 ps-5">
            {recentActivity.map((event) => {
              const sector = SECTOR_META[event.serviceCategory];
              const targetStatus = STATUS_META[event.newStatus];
              const prevStatus = event.previousStatus
                ? STATUS_META[event.previousStatus]
                : null;
              const relative = formatRelativeTimeAr(
                event.timestamp,
                Number.isNaN(referenceNowMs) ? Date.now() : referenceNowMs
              );
              const fullDate = formatGregorianDateAr(event.timestamp, {
                includeTime: true,
              });

              const dotColor =
                event.kind === "request_created"
                  ? "bg-emerald-500"
                  : targetStatus?.dotClass || "bg-[#244976]";

              return (
                <li key={event.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -start-[27px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${dotColor}`}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 rounded-md border border-transparent hover:border-[#DCE1E8] hover:bg-[#F7F8FA]/70 px-3 py-2 -mx-3 transition-colors duration-150">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Link
                          href={`/admin/requests/${event.requestId}`}
                          className="font-mono font-bold text-[#244976] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244976]"
                          dir="ltr"
                        >
                          {event.requestNumber}
                        </Link>
                        {event.kind === "request_created" ? (
                          <span className="text-[#0F2036] font-medium">
                            تم استلام طلب جديد من{" "}
                            <strong className="font-semibold">
                              {event.customerName}
                            </strong>
                          </span>
                        ) : (
                          <span className="text-[#0F2036] font-medium">
                            تغيّرت حالة الطلب
                            {prevStatus ? ` من "${prevStatus.ar}"` : ""} إلى "
                            {targetStatus ? targetStatus.ar : event.newStatus}"
                          </span>
                        )}
                      </div>

                      {sector && (
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full shrink-0 ${sector.dotClass}`}
                          />
                          <span>{sector.ar}</span>
                        </div>
                      )}
                    </div>

                    <span
                      className="text-xs text-slate-600 shrink-0"
                      title={fullDate}
                    >
                      {relative}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
