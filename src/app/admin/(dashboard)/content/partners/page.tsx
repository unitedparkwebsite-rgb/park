import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { canManageRequests } from "@/lib/supabase/admin-phase-b";
import { getAdminPartnersState } from "@/lib/supabase/partners";
import { toAdminPartnerListItem } from "@/lib/validations/partners-cms";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { PartnersAdminList } from "@/components/admin/PartnersAdminList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة الشركاء والعملاء | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminPartnersPage() {
  const admin = await requireAdmin();
  const state = await getAdminPartnersState();
  const listItems = state.items.map(toAdminPartnerListItem);

  return (
    <div>
      <AdminHeader
        title="إدارة الشركاء والعملاء"
        subtitle="إدارة علامات التصنيع العالمية والعملاء والجهات الحكومية والاستشاريين والمقاولين"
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
              href="/ar/partners"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] transition-colors shadow-xs"
            >
              <ExternalLink className="h-4 w-4 text-[#244976]" />
              <span>عرض صفحة الشركاء العام</span>
            </a>
          </div>
        }
      />

      <PartnersAdminList
        initialItems={listItems}
        supported={state.supported}
        totalPublicCount={state.totalPublicCount}
        originalCount={state.originalCount}
        overrideCount={state.overrideCount}
        customCount={state.customCount}
        hiddenCount={state.hiddenCount}
        groupCounts={state.groupCounts}
        canEdit={canManageRequests(admin.role)}
      />
    </div>
  );
}
