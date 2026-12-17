import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getAdminSiteContent } from "@/lib/supabase/site-content";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ContactContentManager } from "@/components/admin/ContactContentManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "التواصل والروابط | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminContentContactPage() {
  const admin = await requireAdmin();
  const state = await getAdminSiteContent();

  return (
    <div>
      <AdminHeader
        title="التواصل والروابط"
        subtitle="إدارة بيانات التواصل الرسمية وروابط منصات التواصل الاجتماعي في الهيدر والفوتر وصفحة اتصل بنا"
        admin={admin}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/ar/contact"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#244976] transition-colors shadow-xs"
            >
              <ExternalLink className="h-4 w-4" />
              <span>عرض الموقع</span>
            </a>
            <Link
              href="/admin/content"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] transition-colors shadow-xs"
            >
              <ArrowRight className="h-4 w-4 text-[#244976]" />
              <span>العودة للمحتوى</span>
            </Link>
          </div>
        }
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <ContactContentManager initialState={state} userRole={admin.role} />
      </div>
    </div>
  );
}
