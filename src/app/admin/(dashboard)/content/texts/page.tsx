import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { canManageRequests } from "@/lib/supabase/admin-phase-b";
import { getAdminSiteTextsState } from "@/lib/supabase/site-texts";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SiteTextsManager } from "@/components/admin/SiteTextsManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة نصوص الصفحات | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminSiteTextsPage() {
  const admin = await requireAdmin();
  const state = await getAdminSiteTextsState();

  return (
    <div>
      <AdminHeader
        title="إدارة نصوص الصفحات"
        subtitle="تعديل النصوص والعناوين المختارة في الموقع العام باللغتين العربية والإنجليزية مع إمكانية استعادة الأصل"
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
              href="/ar"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] transition-colors shadow-xs"
            >
              <ExternalLink className="h-4 w-4 text-[#244976]" />
              <span>عرض الصفحة الرئيسية</span>
            </a>
          </div>
        }
      />

      <SiteTextsManager
        initialItems={state.items}
        supported={state.supported}
        totalCount={state.totalCount}
        customizedCount={state.customizedCount}
        canEdit={canManageRequests(admin.role)}
      />
    </div>
  );
}
