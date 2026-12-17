import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getAdminProjectsState } from "@/lib/supabase/projects";
import { getNextAvailableProjectCode } from "@/lib/validations/projects-cms";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProjectEditorForm } from "@/components/admin/ProjectEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إضافة مشروع جديد | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminNewProjectPage() {
  const admin = await requireAdmin();
  if (admin.role === "viewer") {
    redirect("/admin/content/projects");
  }

  const state = await getAdminProjectsState();
  const suggestedCode = getNextAvailableProjectCode(
    state.items.map((i) => i.project.code)
  );

  return (
    <div>
      <AdminHeader
        title="إضافة مشروع جديد"
        subtitle="إدخال بيانات المشروع باللغتين وتصنيفاته وصوره لإضافته إلى السجل العام"
        admin={admin}
      />
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <ProjectEditorForm
          mode="create"
          initialProject={null}
          originStatus="custom"
          suggestedCode={suggestedCode}
          supported={state.supported}
          userRole={admin.role}
        />
      </div>
    </div>
  );
}
