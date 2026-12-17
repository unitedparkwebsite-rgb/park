import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getAdminProjectByCode } from "@/lib/supabase/projects";
import { PROJECT_CODE_REGEX } from "@/lib/validations/projects-cms";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProjectEditorForm } from "@/components/admin/ProjectEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تحرير مشروع | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const admin = await requireAdmin();
  const { code } = await params;
  const decoded = decodeURIComponent(code || "").trim().toUpperCase();

  if (!PROJECT_CODE_REGEX.test(decoded)) {
    notFound();
  }

  const { item, supported } = await getAdminProjectByCode(decoded);
  if (!item) {
    notFound();
  }

  return (
    <div>
      <AdminHeader
        title={`${item.project.code} — ${item.project.nameAr}`}
        subtitle="تحديث تفاصيل المشروع أو إخفاؤه أو استعادة نسخته الأصلية"
        admin={admin}
      />
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <ProjectEditorForm
          mode="edit"
          initialProject={item.project}
          originStatus={item.originStatus}
          suggestedCode={item.project.code}
          supported={supported}
          userRole={admin.role}
        />
      </div>
    </div>
  );
}
