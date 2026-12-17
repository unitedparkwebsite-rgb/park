import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getAdminArticlesList } from "@/lib/supabase/articles";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ArticlesListManager } from "@/components/admin/ArticlesListManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة المقالات | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminArticlesListPage() {
  const admin = await requireAdmin();
  const state = await getAdminArticlesList();

  return (
    <div>
      <AdminHeader
        title="إدارة المقالات"
        subtitle="إضافة وتحرير المقالات ثنائية اللغة وإدارة التصنيفات وحالة النشر"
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
              href="/ar/articles"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 px-3.5 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] transition-colors shadow-xs"
            >
              <ExternalLink className="h-4 w-4 text-[#244976]" />
              <span>عرض صفحة المقالات</span>
            </a>
          </div>
        }
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <ArticlesListManager
          initialArticles={state.articles}
          supported={state.supported}
          publishedCount={state.publishedCount}
          draftCount={state.draftCount}
          userRole={admin.role}
        />
      </div>
    </div>
  );
}
