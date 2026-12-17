import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { getAdminArticleById } from "@/lib/supabase/articles";
import { UuidSchema } from "@/lib/validations/service-request";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ArticleEditorForm } from "@/components/admin/ArticleEditorForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تحرير مقال | إدارة بارك المتحدة",
  robots: { index: false, follow: false },
};

export default async function AdminEditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  if (!UuidSchema.safeParse(id).success) {
    notFound();
  }

  const res = await getAdminArticleById(id);
  if (res.supported && !res.article) {
    notFound();
  }

  return (
    <div>
      <AdminHeader
        title={
          res.article
            ? res.article.titleAr || res.article.titleEn || "تحرير مقال"
            : "تحرير مقال"
        }
        subtitle="تحديث محتوى المقال والوسائط والـ SEO وحالة النشر"
        admin={admin}
      />
      <div className="p-4 sm:p-6 max-w-7xl mx-auto">
        <ArticleEditorForm
          mode="edit"
          initialArticle={res.article}
          initialCategories={res.categories}
          supported={res.supported}
          userRole={admin.role}
        />
      </div>
    </div>
  );
}
