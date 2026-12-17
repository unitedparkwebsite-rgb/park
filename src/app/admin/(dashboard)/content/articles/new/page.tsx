import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getAdminArticleCategories } from "@/lib/supabase/articles";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ArticleEditorForm } from "@/components/admin/ArticleEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إنشاء مقال جديد | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminNewArticlePage() {
  const admin = await requireAdmin();
  if (admin.role === "viewer") {
    redirect("/admin/content/articles");
  }

  const catState = await getAdminArticleCategories();

  return (
    <div>
      <AdminHeader
        title="إنشاء مقال جديد"
        subtitle="حرر المقال بالعربية والإنجليزية وعاينه قبل الحفظ كمسودة أو النشر"
        admin={admin}
      />
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <ArticleEditorForm
          mode="create"
          initialArticle={null}
          initialCategories={catState.categories}
          supported={catState.supported}
          userRole={admin.role}
        />
      </div>
    </div>
  );
}
