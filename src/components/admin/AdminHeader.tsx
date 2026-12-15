import { Calendar } from "lucide-react";
import { AdminUser } from "@/lib/supabase/admin-auth";
import {
  formatGregorianDateAr,
  getRiyadhGreeting,
} from "@/components/admin/admin-formatters";

export function AdminHeader({
  title,
  subtitle,
  admin,
  actions,
  greetingMode = false,
  newRequestsCount = 0,
}: {
  title: string;
  subtitle?: string;
  admin: AdminUser;
  actions?: React.ReactNode;
  greetingMode?: boolean;
  newRequestsCount?: number;
}) {
  const currentDate = formatGregorianDateAr(new Date());
  const greeting = getRiyadhGreeting();

  const resolvedTitle = greetingMode
    ? `${greeting}، ${admin.full_name || "مدير النظام"}`
    : title;

  const resolvedSubtitle = greetingMode
    ? newRequestsCount > 0
      ? `لديك ${newRequestsCount} طلبات جديدة بانتظار المعالجة`
      : "لا توجد طلبات معلّقة، كل شيء تحت السيطرة"
    : subtitle;

  return (
    <header className="bg-white border-b border-[#DCE1E8] px-4 sm:px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-[#0F2036] leading-snug">
            {resolvedTitle}
          </h1>
          {resolvedSubtitle && (
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {resolvedSubtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F7F8FA] border border-[#DCE1E8] text-xs text-slate-700">
            <Calendar className="h-3.5 w-3.5 text-[#244976] shrink-0" />
            <span>{currentDate}</span>
          </div>

          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800"
            title="جميع الخدمات تعمل بصورة طبيعية"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none"
            />
            <span>النظام متصل</span>
          </div>

          {actions}
        </div>
      </div>
    </header>
  );
}
