import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getAdminProjectsState } from "@/lib/supabase/projects";
import { toAdminProjectListItem } from "@/lib/validations/projects-cms";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProjectsAdminList } from "@/components/admin/ProjectsAdminList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة المشاريع | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminProjectsPage() {
  const admin = await requireAdmin();
  const state = await getAdminProjectsState();
  const listItems = state.items.map(toAdminProjectListItem);

  return (
    <div>
      <AdminHeader
        title="إدارة سجل المشاريع"
        subtitle="إضافة مشاريع جديدة وتعديل أو إخفاء المشاريع الحالية وإدارة الصور والتمييز"
        admin={admin}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/content"
              className="inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] transition-colors shadow-xs"
            >
              <ArrowRight className="h-4 w-4 text-[#244976]" />
              <span>رجوع للمحتوى</span>
            </Link>
            <a
              href="/ar/projects"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] transition-colors shadow-xs"
            >
              <ExternalLink className="h-4 w-4 text-[#244976]" />
              <span>عرض سجل المشاريع العام</span>
            </a>
          </div>
        }
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <ProjectsAdminList
          initialItems={listItems}
          supported={state.supported}
          totalPublicCount={state.totalPublicCount}
          originalCount={state.originalCount}
          overrideCount={state.overrideCount}
          customCount={state.customCount}
          hiddenCount={state.hiddenCount}
          userRole={admin.role}
        />
      </div>
    </div>
  );
}
