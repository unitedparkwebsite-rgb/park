"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  formatNonJsonHttpError,
  parseSafeApiResponse,
} from "@/lib/http/safe-response";
import type { ArticleRecord } from "@/lib/validations/articles";
import { formatGregorianDateAr } from "@/components/admin/admin-formatters";

const MIGRATION_REQUIRED_MESSAGE = "هذه الميزة تحتاج تحديث قاعدة البيانات";

export function ArticlesListManager({
  initialArticles,
  supported,
  publishedCount,
  draftCount,
  userRole,
}: {
  initialArticles: ArticleRecord[];
  supported: boolean;
  publishedCount: number;
  draftCount: number;
  userRole: "super_admin" | "admin" | "viewer";
}) {
  const router = useRouter();
  const isViewer = userRole === "viewer";

  const [articles, setArticles] = useState<ArticleRecord[]>(initialArticles);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ArticleRecord | null>(null);

  useEffect(() => {
    setArticles(initialArticles);
  }, [initialArticles]);

  useEffect(() => {
    if (!deleteTarget) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busyId) setDeleteTarget(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteTarget, busyId]);

  const filteredArticles = articles.filter((art) => {
    if (statusFilter !== "all" && art.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      art.titleAr.toLowerCase().includes(q) ||
      art.titleEn.toLowerCase().includes(q) ||
      art.slug.toLowerCase().includes(q) ||
      (art.category?.nameAr.toLowerCase().includes(q) ?? false) ||
      (art.category?.nameEn.toLowerCase().includes(q) ?? false)
    );
  });

  async function handleTogglePublish(article: ArticleRecord) {
    if (isViewer || busyId || !supported) return;
    const nextStatus = article.status === "published" ? "draft" : "published";
    setBusyId(article.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/articles/${article.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
        publishedAt?: string | null;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setFeedback({
          type: "error",
          message:
            parsed.data?.message ||
            formatNonJsonHttpError(parsed.status, "ar"),
        });
        return;
      }

      setArticles((prev) =>
        prev.map((item) =>
          item.id === article.id
            ? {
                ...item,
                status: nextStatus,
                publishedAt: parsed.data?.publishedAt ?? item.publishedAt,
              }
            : item
        )
      );
      setFeedback({
        type: "success",
        message: parsed.data.message || "تم تحديث حالة المقال.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم لتحديث حالة المقال",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || isViewer || busyId || !supported) return;
    setBusyId(deleteTarget.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/articles/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setFeedback({
          type: "error",
          message:
            parsed.data?.message ||
            formatNonJsonHttpError(parsed.status, "ar"),
        });
        return;
      }

      setArticles((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      setFeedback({
        type: "success",
        message: parsed.data.message || "تم حذف المقال.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء الحذف",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {!supported && (
        <div
          role="status"
          className="flex items-start sm:items-center gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-950 shadow-xs"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>{MIGRATION_REQUIRED_MESSAGE}:</strong> جداول المقالات
            (`articles` و`article_categories`) وحاوية الصور (`article-images`) غير
            مضافة بعد في Supabase.
          </span>
        </div>
      )}

      {isViewer && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700"
        >
          <AlertCircle className="h-4 w-4 text-slate-500 shrink-0" />
          <span>
            صلاحية المشاهدة (Viewer): يمكنك استعراض المقالات فقط دون إنشاء أو
            تعديل أو نشر أو حذف.
          </span>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            إخفاء
          </button>
        </div>
      )}

      {/* Filter & Actions Bar */}
      <div className="bg-white rounded-md border border-[#DCE1E8] p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Status filter chips */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: `الكل (${articles.length})` },
                { key: "published", label: `منشور (${publishedCount})` },
                { key: "draft", label: `مسودة (${draftCount})` },
              ] as const
            ).map((chip) => {
              const active = statusFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setStatusFilter(chip.key)}
                  className={`inline-flex min-h-[44px] items-center px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#244976] text-white border-[#244976]"
                      : "bg-[#F7F8FA] text-[#0F2036] border-[#DCE1E8] hover:border-[#244976]"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {!isViewer && supported && (
            <Link
              href="/admin/content/articles/new"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#244976] hover:bg-[#1B385C] px-4 py-2 text-xs font-semibold text-white transition-colors shadow-xs"
            >
              <Plus className="h-4 w-4" />
              <span>إنشاء مقال جديد</span>
            </Link>
          )}
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بعنوان المقال العربي أو الإنجليزي أو الـ slug أو التصنيف..."
            className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] ps-10 pe-4 py-2 text-xs text-[#0F2036] placeholder:text-slate-400 focus:border-[#244976] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Articles List */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-md border border-[#DCE1E8] p-10 text-center shadow-xs">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF3F8] text-[#244976]">
            <BookOpen className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-[#0F2036]">
            {articles.length === 0
              ? "لا توجد مقالات مضافة بعد"
              : "لا توجد نتائج مطابقة للبحث أو التصفية"}
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            {articles.length === 0
              ? "ابدأ بإنشاء أول مقال باللغتين وحفظه كمسودة أو نشره على الموقع."
              : "جرّب تغيير كلمة البحث أو حالة التصفية."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-md border border-[#DCE1E8] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[#DCE1E8] bg-[#F7F8FA] text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3 text-start">العنوان والرابط</th>
                  <th className="px-4 py-3 text-start whitespace-nowrap">الحالة</th>
                  <th className="px-4 py-3 text-start whitespace-nowrap">التصنيف</th>
                  <th className="px-4 py-3 text-start whitespace-nowrap">
                    التاريخ
                  </th>
                  <th className="px-4 py-3 text-end whitespace-nowrap">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE1E8] text-xs">
                {filteredArticles.map((art) => {
                  const isBusy = busyId === art.id;
                  const displayTitle =
                    art.titleAr || art.titleEn || "مقال بدون عنوان";
                  const dateValue =
                    art.status === "published" && art.publishedAt
                      ? art.publishedAt
                      : art.updatedAt || art.createdAt;
                  const dateLabel =
                    art.status === "published" && art.publishedAt
                      ? "نُشر في"
                      : "آخر تعديل";

                  return (
                    <tr
                      key={art.id}
                      className="hover:bg-[#F7F8FA]/70 transition-colors"
                    >
                      <td className="px-4 py-3.5 min-w-[240px]">
                        <Link
                          href={`/admin/content/articles/${art.id}`}
                          className="font-bold text-[#0F2036] hover:text-[#244976] block"
                        >
                          {displayTitle}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono" dir="ltr">
                            /{art.slug}
                          </span>
                          {art.titleAr && art.contentAr && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                              عربي
                            </span>
                          )}
                          {art.titleEn && art.contentEn && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold font-mono">
                              EN
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            art.status === "published"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              art.status === "published"
                                ? "bg-emerald-600"
                                : "bg-amber-500"
                            }`}
                          />
                          {art.status === "published" ? "منشور" : "مسودة"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                        {art.category
                          ? art.category.nameAr || art.category.nameEn
                          : "—"}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">
                        <span className="block text-xs text-slate-500">
                          {dateLabel}
                        </span>
                        <span className="font-medium text-[#0F2036]">
                          {formatGregorianDateAr(dateValue, { short: true })}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/content/articles/${art.id}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#DCE1E8] bg-white hover:border-[#244976] hover:text-[#244976] text-xs font-semibold text-[#0F2036]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>{isViewer ? "عرض" : "تعديل"}</span>
                          </Link>

                          {!isViewer && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleTogglePublish(art)}
                                className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#DCE1E8] bg-white hover:border-[#244976] hover:text-[#244976] text-xs font-semibold text-[#0F2036] disabled:opacity-50 cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : art.status === "published" ? (
                                  <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5 text-emerald-600" />
                                )}
                                <span>
                                  {art.status === "published"
                                    ? "إلغاء النشر"
                                    : "نشر"}
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setDeleteTarget(art)}
                                aria-label={`حذف ${displayTitle}`}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-700 disabled:opacity-50 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-article-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-red-700">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h3
                  id="delete-article-title"
                  className="text-sm font-bold text-[#0F2036]"
                >
                  تأكيد حذف المقال
                </h3>
              </div>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-700">
              هل أنت متأكد من حذف المقال{" "}
              <strong className="text-[#0F2036]">
                {deleteTarget.titleAr || deleteTarget.titleEn}
              </strong>{" "}
              نهائيًا؟ لا يمكن التراجع عن هذا الإجراء.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white text-xs font-semibold text-[#0F2036] hover:bg-[#F7F8FA] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {busyId === deleteTarget.id && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>تأكيد الحذف النهائي</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
