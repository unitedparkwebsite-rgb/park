import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { canManageRequests } from "@/lib/supabase/admin-phase-b";
import { getAdminPartnerById } from "@/lib/supabase/partners";
import {
  PARTNER_GROUP_META,
  getAdminPartnerDisplayName,
} from "@/lib/validations/partners-cms";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { PartnerEditorForm } from "@/components/admin/PartnerEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تعديل بيانات شريك أو عميل | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminEditPartnerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;
  const { item, supported } = await getAdminPartnerById(id);
  if (!item) notFound();

  const names = getAdminPartnerDisplayName(item.groupType, item.record);

  return (
    <div>
      <AdminHeader
        title={`تعديل: ${names.ar}`}
        subtitle={`${PARTNER_GROUP_META[item.groupType].singularAr} — المعرّف: ${item.id}`}
        admin={admin}
      />

      <PartnerEditorForm
        mode="edit"
        initialItem={item}
        supported={supported}
        canEdit={canManageRequests(admin.role)}
      />
    </div>
  );
}
