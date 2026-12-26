import type { Metadata } from "next";
import { Mail, ShieldCheck, UserCheck } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إعدادات الحساب | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

const ROLE_LABELS: Record<string, string> = {
  super_admin: "مدير أعلى (Super Admin)",
  admin: "مدير محتوى وطلبات (Admin)",
  viewer: "مشاهدة فقط (Viewer)",
};

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  const roleLabel = ROLE_LABELS[admin.role] ?? admin.role;

  return (
    <div>
      <AdminHeader
        title="إعدادات الحساب"
        subtitle="إدارة بيانات حسابك وتحديث كلمة المرور"
        admin={admin}
      />

      <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
        {/* Account Overview Card */}
        <section className="bg-white rounded-md border border-[#DCE1E8] p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#DCE1E8]/80 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-full bg-[#244976] text-white flex items-center justify-center font-bold text-sm shrink-0">
                {admin.full_name ? admin.full_name.charAt(0) : "م"}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#0F2036] truncate">
                  {admin.full_name}
                </h2>
                <p className="text-xs text-slate-500">معلومات الحساب الحالي</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800 shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              <span>نشط</span>
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-md border border-[#DCE1E8]/80 bg-[#F7F8FA] p-3.5">
              <dt className="text-slate-500 flex items-center gap-1.5 mb-1">
                <Mail className="h-3.5 w-3.5 text-[#244976]" />
                <span>البريد الإلكتروني</span>
              </dt>
              <dd
                dir="ltr"
                className="font-mono font-semibold text-[#0F2036] text-right break-all"
              >
                {admin.email}
              </dd>
            </div>

            <div className="rounded-md border border-[#DCE1E8]/80 bg-[#F7F8FA] p-3.5">
              <dt className="text-slate-500 flex items-center gap-1.5 mb-1">
                <UserCheck className="h-3.5 w-3.5 text-[#244976]" />
                <span>الصلاحية</span>
              </dt>
              <dd className="font-semibold text-[#0F2036]">{roleLabel}</dd>
            </div>
          </dl>
        </section>

        {/* Self-Service Password Change Form */}
        <ChangePasswordForm />

        {/* Security Tip */}
        <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-4 py-3 text-xs text-slate-600 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            تنبيه أمني: استخدم كلمة مرور فريدة خاصة بلوحة التحكم ولا تشاركها عبر
            تطبيقات المراسلة. لتغيير كلمة المرور مستقبلًا، استخدم هذه الصفحة
            مباشرة دون حذف الحساب من قاعدة البيانات حتى تبقى صلاحياتك محفوظة.
          </p>
        </div>
      </div>
    </div>
  );
}
