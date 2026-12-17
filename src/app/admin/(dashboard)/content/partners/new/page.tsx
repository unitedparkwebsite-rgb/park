import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { canManageRequests } from "@/lib/supabase/admin-phase-b";
import { getAdminPartnersSummary } from "@/lib/supabase/partners";
import {
  PARTNER_GROUP_TYPES,
  type PartnerGroupType,
} from "@/lib/validations/partners-cms";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { PartnerEditorForm } from "@/components/admin/PartnerEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إضافة شريك أو عميل جديد | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminNewPartnerPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  const admin = await requireAdmin();
  const [summary, sp] = await Promise.all([
    getAdminPartnersSummary(),
    searchParams,
  ]);

  const requestedGroup = sp?.group;
  const initialGroup: PartnerGroupType =
    requestedGroup &&
    (PARTNER_GROUP_TYPES as readonly string[]).includes(requestedGroup)
      ? (requestedGroup as PartnerGroupType)
      : "manufacturer";

  return (
    <div>
      <AdminHeader
        title="إضافة شريك أو جهة جديدة"
        subtitle="إدخال بيانات الشريك أو العميل باللغتين العربية والإنجليزية ورفع الشعار"
        admin={admin}
      />

      <PartnerEditorForm
        mode="create"
        initialGroup={initialGroup}
        supported={summary.supported}
        canEdit={canManageRequests(admin.role)}
      />
    </div>
  );
}
