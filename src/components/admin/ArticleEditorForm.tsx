"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bold,
  CheckCircle2,
  Eye,
  EyeOff,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Plus,
  Quote,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  formatNonJsonHttpError,
  parseSafeApiResponse,
} from "@/lib/http/safe-response";
import {
  ARTICLE_IMAGE_MAX_BYTES,
} from "@/lib/validations/file-magic";

const MIGRATION_REQUIRED_MESSAGE = "هذه الميزة تحتاج تحديث قاعدة البيانات";
import {
  estimateReadingMinutes,
  generateArticleSlug,
  type ArticleCategoryRecord,
  type ArticleRecord,
  type ArticleStatus,
} from "@/lib/validations/articles";
import { ArticleImage } from "@/components/articles/ArticleImage";
import { ArticleMarkdown } from "@/components/articles/ArticleMarkdown";
import { formatGregorianDateAr } from "@/components/admin/admin-formatters";

interface EditorFormValues {
  slug: string;
  status: ArticleStatus;
  categoryId: string;
  coverImageUrl: string;
  coverImageAltAr: string;
  coverImageAltEn: string;
  titleAr: string;
  titleEn: string;
  excerptAr: string;
  excerptEn: string;
  contentAr: string;
  contentEn: string;
  seoDescriptionAr: string;
  seoDescriptionEn: string;
  publishedAtLocal: string;
}

function toDatetimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function buildInitialValues(article: ArticleRecord | null): EditorFormValues {
  if (!article) {
    return {
      slug: "",
      status: "draft",
      categoryId: "",
      coverImageUrl: "",
      coverImageAltAr: "",
      coverImageAltEn: "",
      titleAr: "",
      titleEn: "",
      excerptAr: "",
      excerptEn: "",
      contentAr: "",
      contentEn: "",
      seoDescriptionAr: "",
      seoDescriptionEn: "",
      publishedAtLocal: "",
    };
  }
  return {
    slug: article.slug,
    status: article.status,
    categoryId: article.categoryId || "",
    coverImageUrl: article.coverImageUrl || "",
    coverImageAltAr: article.coverImageAltAr,
    coverImageAltEn: article.coverImageAltEn,
    titleAr: article.titleAr,
    titleEn: article.titleEn,
    excerptAr: article.excerptAr,
    excerptEn: article.excerptEn,
    contentAr: article.contentAr,
    contentEn: article.contentEn,
    seoDescriptionAr: article.seoDescriptionAr,
    seoDescriptionEn: article.seoDescriptionEn,
    publishedAtLocal: toDatetimeLocalValue(article.publishedAt),
  };
}

export function ArticleEditorForm({
  mode,
  initialArticle,
  initialCategories,
  supported,
  userRole,
}: {
  mode: "create" | "edit";
  initialArticle: ArticleRecord | null;
  initialCategories: ArticleCategoryRecord[];
  supported: boolean;
  userRole: "super_admin" | "admin" | "viewer";
}) {
  const router = useRouter();
  const isViewer = userRole === "viewer";

  const [articleId, setArticleId] = useState<string | null>(
    initialArticle?.id ?? null
  );
  const [categories, setCategories] =
    useState<ArticleCategoryRecord[]>(initialCategories);
  const [values, setValues] = useState<EditorFormValues>(() =>
    buildInitialValues(initialArticle)
  );
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(buildInitialValues(initialArticle))
  );
  const [slugManuallyEdited, setSlugManuallyEdited] = useState<boolean>(
    mode === "edit" && Boolean(initialArticle?.slug)
  );
  const [activeLang, setActiveLang] = useState<"ar" | "en">("ar");
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const [savingAction, setSavingAction] = useState<
    null | "draft" | "publish" | "unpublish"
  >(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Inline category creator
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatAr, setNewCatAr] = useState("");
  const [newCatEn, setNewCatEn] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);

  // Unsaved-changes modal for in-app navigation
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);

  const contentTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const inlineImageInputRef = useRef<HTMLInputElement | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(values) !== savedSnapshot,
    [values, savedSnapshot]
  );

  // Browser tab / reload unsaved-changes guard
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Escape closes modals
  useEffect(() => {
    if (!previewModalOpen && !leaveConfirmOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewModalOpen(false);
        setLeaveConfirmOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewModalOpen, leaveConfirmOpen]);

  function updateField<K extends keyof EditorFormValues>(
    field: K,
    nextVal: EditorFormValues[K]
  ) {
    setValues((prev) => {
      const updated = { ...prev, [field]: nextVal };
      if (
        !slugManuallyEdited &&
        (field === "titleEn" || field === "titleAr")
      ) {
        const nextEn =
          field === "titleEn" ? String(nextVal) : updated.titleEn;
        const nextAr =
          field === "titleAr" ? String(nextVal) : updated.titleAr;
        if (nextEn.trim() || nextAr.trim()) {
          updated.slug = generateArticleSlug(nextEn, nextAr);
        }
      }
      return updated;
    });
  }

  function handleRegenerateSlug() {
    setSlugManuallyEdited(false);
    setValues((prev) => ({
      ...prev,
      slug: generateArticleSlug(prev.titleEn, prev.titleAr),
    }));
  }

  function insertMarkdownSnippet(
    before: string,
    after = "",
    placeholder = ""
  ) {
    const fieldName: "contentAr" | "contentEn" =
      activeLang === "ar" ? "contentAr" : "contentEn";
    const textarea = contentTextareaRef.current;
    const currentText = values[fieldName];

    if (!textarea) {
      updateField(fieldName, `${currentText}${before}${placeholder}${after}`);
      return;
    }

    const start = textarea.selectionStart ?? currentText.length;
    const end = textarea.selectionEnd ?? currentText.length;
    const selected = currentText.slice(start, end) || placeholder;
    const nextText =
      currentText.slice(0, start) +
      before +
      selected +
      after +
      currentText.slice(end);

    updateField(fieldName, nextText);

    requestAnimationFrame(() => {
      textarea.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      textarea.setSelectionRange(cursorStart, cursorEnd);
    });
  }

  async function uploadImageFile(
    file: File
  ): Promise<{ url: string; proxyUrl: string } | null> {
    if (file.size === 0) {
      setFeedback({ type: "error", message: "ملف الصورة المحدد فارغ." });
      return null;
    }
    if (file.size > ARTICLE_IMAGE_MAX_BYTES) {
      setFeedback({
        type: "error",
        message: "حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميجابايت).",
      });
      return null;
    }

    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/api/admin/articles/upload-image", {
      method: "POST",
      body: fd,
    });
    const parsed = await parseSafeApiResponse<{
      success?: boolean;
      message?: string;
      url?: string;
      proxyUrl?: string;
    }>(res);

    if (!parsed.ok || !parsed.data?.success || !parsed.data.url) {
      setFeedback({
        type: "error",
        message:
          parsed.data?.message ||
          formatNonJsonHttpError(parsed.status, "ar"),
      });
      return null;
    }

    return {
      url: parsed.data.url,
      proxyUrl: parsed.data.proxyUrl || parsed.data.url,
    };
  }

  async function handleCoverFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || isViewer || !supported) return;

    setUploadingCover(true);
    setFeedback(null);
    try {
      const uploaded = await uploadImageFile(file);
      if (uploaded) {
        updateField("coverImageUrl", uploaded.url);
        setFeedback({
          type: "success",
          message: "تم رفع صورة الغلاف بنجاح. تذكّر حفظ المقال لتثبيت التغيير.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء رفع صورة الغلاف.",
      });
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleInlineImageFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || isViewer || !supported) return;

    setUploadingInline(true);
    setFeedback(null);
    try {
      const uploaded = await uploadImageFile(file);
      if (uploaded) {
        const defaultAlt =
          activeLang === "ar" ? "صورة توضيحية" : "Illustration";
        insertMarkdownSnippet(`\n![${defaultAlt}](${uploaded.url})\n`);
        setFeedback({
          type: "success",
          message: "تم رفع الصورة وإدراجها داخل محتوى المقال.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء رفع الصورة.",
      });
    } finally {
      setUploadingInline(false);
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (isViewer || creatingCat || !supported) return;
    setCreatingCat(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/articles/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nameAr: newCatAr, nameEn: newCatEn }),
      });
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
        category?: ArticleCategoryRecord;
      }>(res);

      if (!parsed.ok || !parsed.data?.success || !parsed.data.category) {
        setFeedback({
          type: "error",
          message:
            parsed.data?.message ||
            formatNonJsonHttpError(parsed.status, "ar"),
        });
        return;
      }

      const created = parsed.data.category;
      setCategories((prev) => [...prev, created]);
      updateField("categoryId", created.id);
      setNewCatAr("");
      setNewCatEn("");
      setShowNewCat(false);
      setFeedback({
        type: "success",
        message: `تمت إضافة التصنيف "${created.nameAr}" وتحديده للمقال.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء إضافة التصنيف.",
      });
    } finally {
      setCreatingCat(false);
    }
  }

  async function submitArticle(targetStatus: ArticleStatus) {
    if (isViewer || savingAction || !supported) return;
    setSavingAction(
      targetStatus === "published"
        ? "publish"
        : values.status === "published"
          ? "unpublish"
          : "draft"
    );
    setFeedback(null);

    const effectiveSlug =
      values.slug.trim() ||
      generateArticleSlug(values.titleEn, values.titleAr);

    const publishedAtIso = values.publishedAtLocal
      ? new Date(values.publishedAtLocal).toISOString()
      : targetStatus === "published"
        ? new Date().toISOString()
        : null;

    const payload = {
      slug: effectiveSlug,
      status: targetStatus,
      categoryId: values.categoryId || null,
      coverImageUrl: values.coverImageUrl || null,
      coverImageAltAr: values.coverImageAltAr,
      coverImageAltEn: values.coverImageAltEn,
      titleAr: values.titleAr,
      titleEn: values.titleEn,
      excerptAr: values.excerptAr,
      excerptEn: values.excerptEn,
      contentAr: values.contentAr,
      contentEn: values.contentEn,
      seoDescriptionAr: values.seoDescriptionAr,
      seoDescriptionEn: values.seoDescriptionEn,
      publishedAt: publishedAtIso,
    };

    try {
      const endpoint = articleId
        ? `/api/admin/articles/${articleId}`
        : "/api/admin/articles";
      const method = articleId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
        article?: ArticleRecord;
      }>(res);

      if (!parsed.ok || !parsed.data?.success || !parsed.data.article) {
        setFeedback({
          type: "error",
          message:
            parsed.data?.message ||
            formatNonJsonHttpError(parsed.status, "ar"),
        });
        return;
      }

      const saved = parsed.data.article;
      const nextFormValues = buildInitialValues(saved);
      setValues(nextFormValues);
      setSavedSnapshot(JSON.stringify(nextFormValues));
      setSlugManuallyEdited(true);
      setFeedback({
        type: "success",
        message: parsed.data.message || "تم حفظ المقال بنجاح.",
      });

      if (!articleId) {
        setArticleId(saved.id);
        router.replace(`/admin/content/articles/${saved.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء حفظ المقال.",
      });
    } finally {
      setSavingAction(null);
    }
  }

  function handleBackToList() {
    if (isDirty) {
      setLeaveConfirmOpen(true);
      return;
    }
    router.push("/admin/content/articles");
  }

  const activeTitle = activeLang === "ar" ? values.titleAr : values.titleEn;
  const activeContent =
    activeLang === "ar" ? values.contentAr : values.contentEn;
  const activeExcerpt =
    activeLang === "ar" ? values.excerptAr : values.excerptEn;
  const activeCategory = categories.find((c) => c.id === values.categoryId);
  const arReady = Boolean(values.titleAr.trim() && values.contentAr.trim());
  const enReady = Boolean(values.titleEn.trim() && values.contentEn.trim());

  return (
    <div className="space-y-5">
      {!supported && (
        <div
          role="status"
          className="flex items-start sm:items-center gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-950 shadow-xs"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>{MIGRATION_REQUIRED_MESSAGE}:</strong> لا يمكن
            حفظ المقالات أو رفع الصور قبل تشغيل ملف `admin_phase_c2.sql`.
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
            className="text-xs underline cursor-pointer"
          >
            إخفاء
          </button>
        </div>
      )}

      {/* Top Sticky Action Bar */}
      <div className="bg-white rounded-md border border-[#DCE1E8] p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleBackToList}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-3.5 py-2 text-xs font-semibold text-[#0F2036] cursor-pointer"
          >
            <ArrowRight className="h-4 w-4 text-[#244976]" />
            <span>قائمة المقالات</span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              values.status === "published"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                values.status === "published"
                  ? "bg-emerald-600"
                  : "bg-amber-500"
              }`}
            />
            {values.status === "published" ? "منشور" : "مسودة"}
          </span>

          {isDirty && (
            <span className="text-xs font-semibold text-amber-700">
              • تعديلات غير محفوظة
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewModalOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-white hover:border-[#244976] px-3.5 py-2 text-xs font-semibold text-[#0F2036] cursor-pointer"
          >
            <Eye className="h-4 w-4 text-[#244976]" />
            <span>معاينة كاملة</span>
          </button>

          {!isViewer && supported && (
            <>
              {values.status === "published" ? (
                <button
                  type="button"
                  disabled={Boolean(savingAction)}
                  onClick={() => submitArticle("draft")}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 text-xs font-semibold text-amber-900 disabled:opacity-50 cursor-pointer"
                >
                  {savingAction === "unpublish" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                  <span>إلغاء النشر (تحويل لمسودة)</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={Boolean(savingAction)}
                  onClick={() => submitArticle("draft")}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] hover:border-[#244976] px-3.5 py-2 text-xs font-semibold text-[#0F2036] disabled:opacity-50 cursor-pointer"
                >
                  {savingAction === "draft" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 text-[#244976]" />
                  )}
                  <span>حفظ كمسودة</span>
                </button>
              )}

              <button
                type="button"
                disabled={Boolean(savingAction)}
                onClick={() => submitArticle("published")}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#244976] hover:bg-[#1B385C] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {savingAction === "publish" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>
                  {values.status === "published"
                    ? "حفظ التحديثات المنشورة"
                    : "نشر المقال الآن"}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Metadata & Media Settings Card */}
      <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Slug */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="article-slug"
                className="text-xs font-semibold text-[#0F2036]"
              >
                الرابط المختصر (Slug) *
              </label>
              {!isViewer && (
                <button
                  type="button"
                  onClick={handleRegenerateSlug}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#244976] hover:underline cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>توليد تلقائي</span>
                </button>
              )}
            </div>
            <input
              id="article-slug"
              type="text"
              dir="ltr"
              disabled={isViewer}
              value={values.slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setValues((prev) => ({
                  ...prev,
                  slug: e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, ""),
                }));
              }}
              placeholder="e.g. pumping-station-guide"
              className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-mono text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none disabled:opacity-70"
            />
          </div>

          {/* Category */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="article-category"
                className="text-xs font-semibold text-[#0F2036]"
              >
                التصنيف
              </label>
              {!isViewer && supported && (
                <button
                  type="button"
                  onClick={() => setShowNewCat((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#244976] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>تصنيف جديد</span>
                </button>
              )}
            </div>
            <select
              id="article-category"
              disabled={isViewer}
              value={values.categoryId}
              onChange={(e) => updateField("categoryId", e.target.value)}
              className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none disabled:opacity-70"
            >
              <option value="">بدون تصنيف</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nameAr} — {cat.nameEn}
                </option>
              ))}
            </select>
          </div>

          {/* Published Date */}
          <div>
            <label
              htmlFor="article-published-at"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              تاريخ النشر (يُملأ تلقائيًا عند النشر)
            </label>
            <input
              id="article-published-at"
              type="datetime-local"
              dir="ltr"
              disabled={isViewer}
              value={values.publishedAtLocal}
              onChange={(e) => updateField("publishedAtLocal", e.target.value)}
              className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-mono text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none disabled:opacity-70"
            />
          </div>
        </div>

        {/* Inline Category Creator */}
        {showNewCat && !isViewer && (
          <form
            onSubmit={handleCreateCategory}
            className="rounded-md border border-[#244976]/30 bg-[#EEF3F8]/60 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#0F2036]">
                إضافة تصنيف جديد للمقالات
              </p>
              <button
                type="button"
                onClick={() => setShowNewCat(false)}
                className="text-xs text-slate-600 hover:text-[#0F2036] cursor-pointer"
              >
                إغلاق
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newCatAr}
                onChange={(e) => setNewCatAr(e.target.value)}
                placeholder="اسم التصنيف بالعربية (مثال: أنظمة الضخ)"
                className="min-h-[44px] rounded-md border border-[#DCE1E8] bg-white px-3 py-2 text-xs text-[#0F2036]"
              />
              <input
                type="text"
                required
                dir="ltr"
                value={newCatEn}
                onChange={(e) => setNewCatEn(e.target.value)}
                placeholder="Category name in English (e.g. Pumping Systems)"
                className="min-h-[44px] rounded-md border border-[#DCE1E8] bg-white px-3 py-2 text-xs text-[#0F2036]"
              />
            </div>
            <button
              type="submit"
              disabled={creatingCat}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#244976] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B385C] disabled:opacity-50 cursor-pointer"
            >
              {creatingCat && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>حفظ التصنيف</span>
            </button>
          </form>
        )}

        {/* Cover Image Upload & Alt Text */}
        <div className="border-t border-[#DCE1E8] pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            <label className="block text-xs font-semibold text-[#0F2036]">
              صورة الغلاف (JPEG / PNG / WebP · بحد أقصى 5MB)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleCoverFileChange}
              />
              {!isViewer && supported && (
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] hover:border-[#244976] px-3.5 py-2 text-xs font-semibold text-[#0F2036] disabled:opacity-50 cursor-pointer"
                >
                  {uploadingCover ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#244976]" />
                  ) : (
                    <Upload className="h-4 w-4 text-[#244976]" />
                  )}
                  <span>
                    {values.coverImageUrl
                      ? "تغيير صورة الغلاف"
                      : "رفع صورة الغلاف"}
                  </span>
                </button>
              )}
              {values.coverImageUrl && !isViewer && (
                <button
                  type="button"
                  onClick={() => updateField("coverImageUrl", "")}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>إزالة</span>
                </button>
              )}
            </div>
            {values.coverImageUrl && (
              <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-md border border-[#DCE1E8] bg-[#EFF2F5]">
                <ArticleImage
                  src={values.coverImageUrl}
                  alt={values.coverImageAltAr || values.titleAr || "Cover preview"}
                  fill
                  sizes="384px"
                  className="object-cover"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cover-alt-ar"
                className="block text-xs font-semibold text-[#0F2036] mb-1.5"
              >
                النص البديل لصورة الغلاف (عربي - Alt)
              </label>
              <input
                id="cover-alt-ar"
                type="text"
                disabled={isViewer}
                value={values.coverImageAltAr}
                onChange={(e) => updateField("coverImageAltAr", e.target.value)}
                placeholder="وصف موجز للصورة يظهر لقارئات الشاشة"
                className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="cover-alt-en"
                className="block text-xs font-semibold text-[#0F2036] mb-1.5"
              >
                Cover Alt Text (English)
              </label>
              <input
                id="cover-alt-en"
                type="text"
                dir="ltr"
                disabled={isViewer}
                value={values.coverImageAltEn}
                onChange={(e) => updateField("coverImageAltEn", e.target.value)}
                placeholder="Brief image description for accessibility"
                className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bilingual Content Tabs & Editor */}
      <div className="bg-white rounded-md border border-[#DCE1E8] shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] bg-[#F7F8FA] px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveLang("ar")}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                activeLang === "ar"
                  ? "bg-[#244976] text-white border-[#244976]"
                  : "bg-white text-[#0F2036] border-[#DCE1E8] hover:border-[#244976]"
              }`}
            >
              <span>المحتوى العربي</span>
              <span
                className={`px-1.5 py-0.5 rounded text-xs ${
                  arReady
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "bg-slate-200/60 text-slate-600"
                }`}
              >
                {arReady ? "مكتمل" : "ناقص"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveLang("en")}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                activeLang === "en"
                  ? "bg-[#244976] text-white border-[#244976]"
                  : "bg-white text-[#0F2036] border-[#DCE1E8] hover:border-[#244976]"
              }`}
            >
              <span>English Content</span>
              <span
                className={`px-1.5 py-0.5 rounded text-xs ${
                  enReady
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "bg-slate-200/60 text-slate-600"
                }`}
              >
                {enReady ? "Ready" : "Incomplete"}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowLivePreview((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2036] hover:border-[#244976] cursor-pointer"
          >
            {showLivePreview ? (
              <EyeOff className="h-4 w-4 text-[#244976]" />
            ) : (
              <Eye className="h-4 w-4 text-[#244976]" />
            )}
            <span>{showLivePreview ? "إخفاء المعاينة الحية" : "إظهار المعاينة الحية"}</span>
          </button>
        </div>

        <div
          dir={activeLang === "ar" ? "rtl" : "ltr"}
          className="p-5 space-y-5"
        >
          {/* Title & Excerpt */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                {activeLang === "ar"
                  ? "عنوان المقال بالعربية"
                  : "Article Title (English)"}
              </label>
              <input
                type="text"
                disabled={isViewer}
                value={activeLang === "ar" ? values.titleAr : values.titleEn}
                onChange={(e) =>
                  updateField(
                    activeLang === "ar" ? "titleAr" : "titleEn",
                    e.target.value
                  )
                }
                placeholder={
                  activeLang === "ar"
                    ? "أدخل عنوان المقال بالعربية..."
                    : "Enter English article title..."
                }
                className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                {activeLang === "ar"
                  ? "وصف SEO (اختياري · حتى 320 حرفًا)"
                  : "SEO Meta Description (Optional · max 320 chars)"}
              </label>
              <input
                type="text"
                disabled={isViewer}
                value={
                  activeLang === "ar"
                    ? values.seoDescriptionAr
                    : values.seoDescriptionEn
                }
                onChange={(e) =>
                  updateField(
                    activeLang === "ar"
                      ? "seoDescriptionAr"
                      : "seoDescriptionEn",
                    e.target.value
                  )
                }
                placeholder={
                  activeLang === "ar"
                    ? "يُستخرج تلقائيًا من المقتطف إذا تُرك فارغًا"
                    : "Defaults to excerpt if left blank"
                }
                className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
              {activeLang === "ar"
                ? "المقتطف المختصر (يظهر في بطاقة المقال)"
                : "Short Excerpt (shown in article card)"}
            </label>
            <textarea
              rows={2}
              disabled={isViewer}
              value={activeLang === "ar" ? values.excerptAr : values.excerptEn}
              onChange={(e) =>
                updateField(
                  activeLang === "ar" ? "excerptAr" : "excerptEn",
                  e.target.value
                )
              }
              placeholder={
                activeLang === "ar"
                  ? "ملخص موجز في سطر أو سطرين (يُستخرج تلقائيًا من بداية النص إذا تُرك فارغًا)..."
                  : "Brief 1-2 line summary (auto-derived from body if empty)..."
              }
              className="w-full rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2.5 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Markdown Toolbar + Editor + Live Preview */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#0F2036]">
                {activeLang === "ar"
                  ? "محتوى المقال (Markdown مبسّط · لا يسمح بوسوم HTML)"
                  : "Article Body (Simple Markdown · Raw HTML disabled)"}
              </label>

              {!isViewer && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-1">
                  <button
                    type="button"
                    title="عنوان رئيسي فرعي ##"
                    onClick={() => insertMarkdownSnippet("\n## ", "\n", "عنوان فرعي")}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-2 text-xs font-bold text-[#0F2036] hover:bg-white cursor-pointer"
                  >
                    <Heading2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="عنوان فرعي ###"
                    onClick={() => insertMarkdownSnippet("\n### ", "\n", "عنوان أصغر")}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-2 text-xs font-bold text-[#0F2036] hover:bg-white cursor-pointer"
                  >
                    <Heading3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="غامق"
                    onClick={() => insertMarkdownSnippet("**", "**", "نص غامق")}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-2 text-xs text-[#0F2036] hover:bg-white cursor-pointer"
                  >
                    <Bold className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="مائل"
                    onClick={() => insertMarkdownSnippet("*", "*", "نص مائل")}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-2 text-xs text-[#0F2036] hover:bg-white cursor-pointer"
                  >
                    <Italic className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="قائمة نقطية"
                    onClick={() => insertMarkdownSnippet("\n- ", "\n", "عنصر قائمة")}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-2 text-xs text-[#0F2036] hover:bg-white cursor-pointer"
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="قائمة مرقمة"
                    onClick={() => insertMarkdownSnippet("\n1. ", "\n", "خطوة أولى")}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-2 text-xs text-[#0F2036] hover:bg-white cursor-pointer"
                  >
                    <ListOrdered className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="اقتباس"
                    onClick={() => insertMarkdownSnippet("\n> ", "\n", "نص الاقتباس")}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-2 text-xs text-[#0F2036] hover:bg-white cursor-pointer"
                  >
                    <Quote className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="إدراج رابط"
                    onClick={() =>
                      insertMarkdownSnippet("[", "](https://www.park.com.sa)", "نص الرابط")
                    }
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-2 text-xs text-[#0F2036] hover:bg-white cursor-pointer"
                  >
                    <Link2 className="h-4 w-4" />
                  </button>

                  {supported && (
                    <>
                      <input
                        ref={inlineImageInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleInlineImageFileChange}
                      />
                      <button
                        type="button"
                        disabled={uploadingInline}
                        onClick={() => inlineImageInputRef.current?.click()}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded bg-[#244976] px-2.5 text-xs font-semibold text-white hover:bg-[#1B385C] disabled:opacity-50 cursor-pointer"
                      >
                        {uploadingInline ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5" />
                        )}
                        <span>إدراج صورة</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            <div
              className={`grid grid-cols-1 gap-4 ${
                showLivePreview ? "lg:grid-cols-2" : ""
              }`}
            >
              <textarea
                ref={contentTextareaRef}
                rows={16}
                disabled={isViewer}
                value={activeContent}
                onChange={(e) =>
                  updateField(
                    activeLang === "ar" ? "contentAr" : "contentEn",
                    e.target.value
                  )
                }
                placeholder={
                  activeLang === "ar"
                    ? "اكتب محتوى المقال هنا بصيغة Markdown...\n\n## مقدمة\nنص الفقرة هنا..."
                    : "Write article content here using Markdown...\n\n## Introduction\nParagraph text..."
                }
                className="w-full rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-3.5 text-xs sm:text-sm leading-relaxed text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none font-sans"
              />

              {showLivePreview && (
                <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA]/60 p-4 max-h-[460px] overflow-y-auto">
                  <p className="text-xs font-semibold text-[#767E80] border-b border-[#DCE1E8] pb-2 mb-3">
                    {activeLang === "ar"
                      ? "المعاينة الحية (بنفس محوّل الموقع العام)"
                      : "Live Preview (using public renderer)"}
                  </p>
                  {activeContent.trim() ? (
                    <ArticleMarkdown content={activeContent} />
                  ) : (
                    <p className="text-xs text-slate-500">
                      {activeLang === "ar"
                        ? "ابدأ بكتابة المحتوى لرؤية المعاينة الحية هنا..."
                        : "Start writing content to preview it here..."}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Draft Preview Modal matching Public Article Page */}
      {previewModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="معاينة المقال"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6"
        >
          <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-md border border-[#DCE1E8] bg-[#F7F8FA] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-[#DCE1E8] bg-white px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F2036]">
                <Eye className="h-4 w-4 text-[#244976]" />
                <span>
                  معاينة مطابقة للموقع العام ({activeLang === "ar" ? "العربية" : "English"})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              dir={activeLang === "ar" ? "rtl" : "ltr"}
              className="overflow-y-auto p-5 sm:p-8 space-y-6"
            >
              <div className="border border-[#DCE1E8] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#465466]">
                  {activeCategory && (
                    <span className="border border-[#244976]/20 bg-[#EFF2F5] px-2.5 py-1 font-semibold text-[#244976]">
                      {activeLang === "ar"
                        ? activeCategory.nameAr
                        : activeCategory.nameEn}
                    </span>
                  )}
                  <span>
                    {formatGregorianDateAr(
                      values.publishedAtLocal || new Date().toISOString()
                    )}
                  </span>
                  <span>
                    • {estimateReadingMinutes(activeContent, activeLang)}{" "}
                    {activeLang === "ar" ? "دقيقة قراءة" : "min read"}
                  </span>
                </div>

                <h1 className="mt-4 text-2xl sm:text-3xl font-semibold text-[#0F2036]">
                  {activeTitle ||
                    (activeLang === "ar"
                      ? "عنوان المقال (لم يُدخل بعد)"
                      : "Untitled Article")}
                </h1>

                {activeExcerpt && (
                  <p className="mt-3 text-base leading-relaxed text-[#465466]">
                    {activeExcerpt}
                  </p>
                )}

                {values.coverImageUrl && (
                  <div className="relative mt-6 aspect-video w-full overflow-hidden border border-[#DCE1E8] bg-[#EFF2F5]">
                    <ArticleImage
                      src={values.coverImageUrl}
                      alt={
                        activeLang === "ar"
                          ? values.coverImageAltAr || activeTitle
                          : values.coverImageAltEn || activeTitle
                      }
                      fill
                      sizes="(max-width: 768px) 100vw, 720px"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="mx-auto mt-8 max-w-[720px]">
                  <ArticleMarkdown content={activeContent} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved-Changes Leave Confirmation Modal */}
      {leaveConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تغييرات غير محفوظة"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 text-amber-700">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h3 className="text-sm font-bold text-[#0F2036]">
                توجد تعديلات غير محفوظة
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">
              إذا غادرت هذه الصفحة الآن فستفقد التعديلات التي أجريتها منذ آخر
              حفظ. هل تريد المتابعة والمغادرة؟
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLeaveConfirmOpen(false)}
                className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white text-xs font-semibold text-[#0F2036] hover:bg-[#F7F8FA] cursor-pointer"
              >
                البقاء في المحرر
              </button>
              <button
                type="button"
                onClick={() => router.push("/admin/content/articles")}
                className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-xs font-semibold text-white cursor-pointer"
              >
                مغادرة بدون حفظ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
