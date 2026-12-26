import type { Metadata } from "next";
import { AlertCircle, Database } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import {
  ANALYTICS_MIGRATION_REQUIRED_MESSAGE,
  getDetailedAnalytics,
} from "@/lib/supabase/analytics";
import type { AnalyticsRangeDays } from "@/lib/validations/analytics";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AnalyticsOverview } from "@/components/admin/AnalyticsOverview";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إحصاءات الزوار | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const rangeDays: AnalyticsRangeDays = params?.range === "7" ? 7 : 30;
  const result = await getDetailedAnalytics(rangeDays);

  return (
    <div>
      <AdminHeader
        title="إحصاءات الزوار"
        subtitle="متابعة الزيارات والزوار الفريدين وأكثر الصفحات زيارة ومصادر الدخول"
        admin={admin}
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        {result.migrationRequired ? (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-6 text-amber-950 shadow-xs space-y-3">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <Database className="h-5 w-5" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <h2 className="text-sm font-bold text-amber-950">
                  تحديث قاعدة البيانات مطلوب لتفعيل الإحصاءات
                </h2>
                <p className="text-xs text-amber-900 leading-relaxed">
                  {ANALYTICS_MIGRATION_REQUIRED_MESSAGE}
                </p>
                <p className="text-xs text-amber-800 leading-relaxed">
                  بعد تنفيذ الملف في SQL Editor داخل مشروع Supabase، سيبدأ الموقع
                  العام تلقائيًا باحتساب الزيارات الجديدة وعرضها هنا فورًا دون
                  تعديل أي إعدادات أخرى.
                </p>
              </div>
            </div>
          </div>
        ) : result.error || !result.data ? (
          <div className="rounded-md border border-rose-200 bg-rose-50 p-6 text-rose-900 shadow-xs">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
              <p className="text-sm font-semibold">
                تعذّر تحميل بيانات الإحصاءات في الوقت الحالي. يرجى إعادة المحاولة
                بعد قليل.
              </p>
            </div>
          </div>
        ) : (
          <AnalyticsOverview data={result.data} rangeDays={rangeDays} />
        )}
      </div>
    </div>
  );
}
