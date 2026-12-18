"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Pencil,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  formatNonJsonHttpError,
  parseSafeApiResponse,
} from "@/lib/http/safe-response";
import {
  SITE_TEXT_GROUPS,
  SITE_TEXT_GROUP_META,
  SITE_TEXT_VAR_META,
  findDisallowedPlaceholders,
  interpolateSiteText,
  sanitizePlainSiteText,
  type AdminSiteTextItem,
  type SiteTextGroup,
  type SiteTextVar,
} from "@/lib/validations/site-texts-client";
import { formatGregorianDateAr } from "@/components/admin/admin-formatters";

const MIGRATION_REQUIRED_MESSAGE = "هذه الميزة تحتاج تحديث قاعدة البيانات";

export function SiteTextsManager({
  initialItems,
  supported,
  totalCount,
  customizedCount,
  canEdit,
}: {
  initialItems: AdminSiteTextItem[];
  supported: boolean;
  totalCount: number;
  customizedCount: number;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [activeGroup, setActiveGroup] = useState<SiteTextGroup | "all">("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "modified" | "default"
  >("all");
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modal state
  const [editingItem, setEditingItem] = useState<AdminSiteTextItem | null>(
    null
  );
  const [draftAr, setDraftAr] = useState("");
  const [draftEn, setDraftEn] = useState("");
  const [modalTab, setModalTab] = useState<"ar" | "en">("ar");
  const [saving, setSaving] = useState(false);
  const [resetBusyKey, setResetBusyKey] = useState<string | null>(null);
  const [resetConfirmItem, setResetConfirmItem] =
    useState<AdminSiteTextItem | null>(null);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);

  const q = query.trim().toLowerCase();

  const groupCounts = useMemo(() => {
    const map: Record<SiteTextGroup, { total: number; modified: number }> = {
      home: { total: 0, modified: 0 },
      sectors: { total: 0, modified: 0 },
      about: { total: 0, modified: 0 },
      general: { total: 0, modified: 0 },
    };
    for (const item of initialItems) {
      map[item.definition.group].total++;
      if (item.isModified) map[item.definition.group].modified++;
    }
    return map;
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    return initialItems.filter((item) => {
      if (activeGroup !== "all" && item.definition.group !== activeGroup)
        return false;
      if (statusFilter === "modified" && !item.isModified) return false;
      if (statusFilter === "default" && item.isModified) return false;
      if (!q) return true;
      const hay = [
        item.definition.key,
        item.definition.labelAr,
        item.definition.descriptionAr,
        item.currentAr,
        item.currentEn,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [initialItems, activeGroup, statusFilter, q]);

  const groupedSections = useMemo(() => {
    const groupsToRender: SiteTextGroup[] =
      activeGroup === "all" ? [...SITE_TEXT_GROUPS] : [activeGroup];
    return groupsToRender
      .map((group) => ({
        group,
        meta: SITE_TEXT_GROUP_META[group],
        items: filteredItems.filter((it) => it.definition.group === group),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [activeGroup, filteredItems]);

  const isModalDirty = editingItem
    ? draftAr !== editingItem.currentAr || draftEn !== editingItem.currentEn
    : false;

  useEffect(() => {
    if (!isModalDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isModalDirty]);

  function openEditor(item: AdminSiteTextItem) {
    setEditingItem(item);
    setDraftAr(item.currentAr);
    setDraftEn(item.currentEn);
    setModalTab("ar");
    setDiscardConfirmOpen(false);
    setFeedback(null);
  }

  function requestCloseModal() {
    if (saving) return;
    if (isModalDirty) {
      setDiscardConfirmOpen(true);
      return;
    }
    setEditingItem(null);
  }

  function insertVariable(varName: SiteTextVar) {
    const token = `{${varName}}`;
    if (modalTab === "ar") {
      setDraftAr((prev) =>
        prev.includes(token) ? prev : `${prev ? prev + " " : ""}${token}`
      );
    } else {
      setDraftEn((prev) =>
        prev.includes(token) ? prev : `${prev ? prev + " " : ""}${token}`
      );
    }
  }

  async function handleSaveModal(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem || !canEdit) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/content/texts/${encodeURIComponent(editingItem.definition.key)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            valueAr: draftAr,
            valueEn: draftEn,
          }),
        }
      );
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setFeedback({
          type: "error",
          text:
            parsed.data?.message ||
            formatNonJsonHttpError(res.status, "ar") ||
            "تعذر حفظ التعديل",
        });
        return;
      }

      setEditingItem(null);
      setFeedback({
        type: "success",
        text: parsed.data.message || "تم حفظ النص بنجاح.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر الاتصال بالخادم أثناء الحفظ.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleResetItem(item: AdminSiteTextItem) {
    if (!canEdit) return;
    setResetBusyKey(item.definition.key);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/content/texts/${encodeURIComponent(item.definition.key)}`,
        {
          method: "DELETE",
        }
      );
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);
      if (!parsed.ok || !parsed.data?.success) {
        setFeedback({
          type: "error",
          text:
            parsed.data?.message ||
            formatNonJsonHttpError(res.status, "ar") ||
            "تعذر استعادة النص الافتراضي",
        });
        return;
      }

      setResetConfirmItem(null);
      if (editingItem?.definition.key === item.definition.key) {
        setEditingItem(null);
      }
      setFeedback({
        type: "success",
        text: parsed.data.message || "تمت استعادة النص الأصلي.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر الاتصال بالخادم أثناء الاستعادة.",
      });
    } finally {
      setResetBusyKey(null);
    }
  }

  const sanitizedAr = editingItem
    ? sanitizePlainSiteText(draftAr, editingItem.definition.kind)
    : "";
  const sanitizedEn = editingItem
    ? sanitizePlainSiteText(draftEn, editingItem.definition.kind)
    : "";
  const badVarsAr = editingItem
    ? findDisallowedPlaceholders(sanitizedAr, editingItem.definition.allowedVars)
    : [];
  const badVarsEn = editingItem
    ? findDisallowedPlaceholders(sanitizedEn, editingItem.definition.allowedVars)
    : [];
  const overLimitAr = editingItem
    ? sanitizedAr.length > editingItem.definition.maxLength
    : false;
  const overLimitEn = editingItem
    ? sanitizedEn.length > editingItem.definition.maxLength
    : false;

  const previewSampleVars = {
    projects_count: SITE_TEXT_VAR_META.projects_count.sampleValue,
    partners_count: SITE_TEXT_VAR_META.partners_count.sampleValue,
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
      {!supported && (
        <div
          role="status"
          className="flex items-start sm:items-center gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-950 shadow-xs"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>{MIGRATION_REQUIRED_MESSAGE}:</strong> جدول{" "}
            <span dir="ltr" className="font-mono font-semibold">
              site_texts
            </span>{" "}
            غير موجود بعد في قاعدة البيانات. يعرض الموقع العام النصوص الافتراضية
            المعتمدة في الكود بأمان حتى تنفيذ ملف SQL للمرحلة C5.
          </span>
        </div>
      )}

      {!canEdit && (
        <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-4 py-3 text-xs text-[#3B4859]">
          حسابك بصلاحية المشاهدة (Viewer) فقط؛ يمكنك استعراض النصوص ومعاينتها دون
          التعديل أو الحفظ.
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-start sm:items-center justify-between gap-3 rounded-md border px-4 py-3 text-xs shadow-xs ${
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-950"
              : "border-red-300 bg-red-50 text-red-900"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="إغلاق التنبيه"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-current opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-slate-600">إجمالي النصوص القابلة للتعديل</p>
          <p className="mt-1 font-mono text-lg font-bold text-[#0F2036] tabular-nums">
            {totalCount}
          </p>
        </div>
        <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-slate-600">النصوص المعدّلة حاليًا</p>
          <p className="mt-1 font-mono text-lg font-bold text-[#244976] tabular-nums">
            {customizedCount}
          </p>
        </div>
        <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-slate-600">تستخدم النص الافتراضي</p>
          <p className="mt-1 font-mono text-lg font-bold text-slate-700 tabular-nums">
            {totalCount - customizedCount}
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-md border border-[#DCE1E8] bg-white p-4 shadow-xs space-y-4">
        <div
          role="tablist"
          aria-label="مجموعات نصوص الموقع"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === "all"}
            onClick={() => setActiveGroup("all")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none ${
              activeGroup === "all"
                ? "border-[#244976] bg-[#244976] text-white"
                : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036] hover:border-[#244976]/50"
            }`}
          >
            <span>الكل</span>
            <span className="font-mono text-xs tabular-nums">
              ({totalCount})
            </span>
          </button>

          {SITE_TEXT_GROUPS.map((g) => {
            const selected = activeGroup === g;
            const c = groupCounts[g];
            return (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveGroup(g)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none ${
                  selected
                    ? "border-[#244976] bg-[#244976] text-white"
                    : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036] hover:border-[#244976]/50"
                }`}
              >
                <span>{SITE_TEXT_GROUP_META[g].labelAr}</span>
                <span className="font-mono text-xs tabular-nums">
                  ({c.total})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-[#DCE1E8]/80">
          <div className="relative w-full md:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-3 h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالعنوان أو النص الحالي أو المفتاح..."
              aria-label="بحث في النصوص"
              className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-[#F7F8FA] pr-10 pl-10 text-sm text-[#0F2036] placeholder:text-slate-500 focus:border-[#244976] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="مسح البحث"
                className="absolute top-1/2 -translate-y-1/2 left-1 inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-slate-500 hover:text-[#0F2036]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", "كل النصوص"],
                ["modified", "معدّل فقط"],
                ["default", "افتراضي فقط"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setStatusFilter(k)}
                className={`inline-flex min-h-[44px] items-center rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors motion-reduce:transition-none ${
                  statusFilter === k
                    ? "border-[#0F2036] bg-[#0F2036] text-white"
                    : "border-[#DCE1E8] bg-white text-slate-700 hover:bg-[#F7F8FA]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped Sections */}
      {groupedSections.length === 0 ? (
        <div className="rounded-md border border-[#DCE1E8] bg-white p-10 text-center shadow-xs">
          <FileText className="h-8 w-8 mx-auto text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-[#0F2036]">
            لا توجد نصوص مطابقة لخيارات البحث أو الفلترة الحالية
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSections.map(({ group, meta, items }) => (
            <section
              key={group}
              className="rounded-md border border-[#DCE1E8] bg-white shadow-xs overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DCE1E8] bg-[#F7F8FA] px-5 py-4">
                <div>
                  <h2 className="text-base font-bold text-[#0F2036]">
                    {meta.labelAr}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {meta.descriptionAr}
                  </p>
                </div>
                <a
                  href={meta.previewHrefAr}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#EEF3F8] px-3.5 py-2 text-xs font-semibold text-[#244976]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>عرض الصفحة</span>
                </a>
              </div>

              <div className="divide-y divide-[#DCE1E8]">
                {items.map((item) => {
                  const isResetting = resetBusyKey === item.definition.key;
                  return (
                    <div
                      key={item.definition.key}
                      className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F7F8FA]/50 transition-colors motion-reduce:transition-none"
                    >
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0F2036]">
                            {item.definition.labelAr}
                          </h3>
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              item.isModified
                                ? "border-blue-200 bg-blue-50 text-[#244976]"
                                : "border-slate-200 bg-slate-100 text-slate-700"
                            }`}
                          >
                            {item.isModified ? "معدّل" : "افتراضي"}
                          </span>
                          <span
                            dir="ltr"
                            className="font-mono text-xs text-slate-500"
                          >
                            {item.definition.key}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600">
                          {item.definition.descriptionAr}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                          <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2">
                            <p className="text-xs font-semibold text-slate-500 mb-1">
                              العربية
                            </p>
                            <p className="text-xs text-[#0F2036] line-clamp-2 leading-relaxed">
                              {item.currentAr}
                            </p>
                          </div>
                          <div
                            dir="ltr"
                            className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-left"
                          >
                            <p className="text-xs font-semibold text-slate-500 mb-1">
                              English
                            </p>
                            <p className="text-xs text-[#0F2036] line-clamp-2 leading-relaxed">
                              {item.currentEn}
                            </p>
                          </div>
                        </div>

                        {item.updatedAt && (
                          <p className="text-xs text-slate-500">
                            آخر تعديل:{" "}
                            {formatGregorianDateAr(item.updatedAt, {
                              short: true,
                            })}{" "}
                            {item.updatedByEmail
                              ? `(${item.updatedByEmail})`
                              : ""}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={item.definition.previewPathAr}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#0F2036]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#244976]" />
                          <span>عرض الصفحة</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => openEditor(item)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#244976] hover:bg-[#1B385C] px-4 py-2 text-xs font-semibold text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{canEdit ? "تعديل" : "معاينة"}</span>
                        </button>

                        {canEdit && item.isModified && (
                          <button
                            type="button"
                            disabled={isResetting}
                            onClick={() => setResetConfirmItem(item)}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900 disabled:opacity-60"
                          >
                            {isResetting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <RotateCcw className="h-3.5 w-3.5" />
                            )}
                            <span>استعادة الأصل</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-site-text-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/55 p-3 sm:p-5 overflow-y-auto"
        >
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-3xl rounded-md border border-[#DCE1E8] bg-white shadow-2xl overflow-hidden my-auto"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#DCE1E8] bg-[#F7F8FA] px-5 py-4">
              <div>
                <h2
                  id="edit-site-text-title"
                  className="text-base font-bold text-[#0F2036]"
                >
                  {editingItem.definition.labelAr}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  {editingItem.definition.descriptionAr}
                </p>
                <span
                  dir="ltr"
                  className="mt-1 inline-block font-mono text-xs text-slate-500"
                >
                  {editingItem.definition.key}
                </span>
              </div>
              <button
                type="button"
                onClick={requestCloseModal}
                aria-label="إغلاق نافذة التحرير"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-slate-500 hover:bg-white hover:text-[#0F2036]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Language Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalTab("ar")}
                    className={`inline-flex min-h-[44px] items-center rounded-md border px-4 py-2 text-xs font-semibold ${
                      modalTab === "ar"
                        ? "border-[#244976] bg-[#244976] text-white"
                        : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036]"
                    }`}
                  >
                    العربية
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab("en")}
                    className={`inline-flex min-h-[44px] items-center rounded-md border px-4 py-2 text-xs font-semibold ${
                      modalTab === "en"
                        ? "border-[#244976] bg-[#244976] text-white"
                        : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036]"
                    }`}
                  >
                    English
                  </button>
                </div>

                {isModalDirty && (
                  <span className="text-xs font-semibold text-amber-700">
                    تعديلات غير محفوظة
                  </span>
                )}
              </div>

              {/* Allowed Variables */}
              {editingItem.definition.allowedVars.length > 0 && (
                <div className="rounded-md border border-[#DCE1E8] bg-[#EEF3F8]/60 p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#244976]">
                    <Sparkles className="h-4 w-4" />
                    <span>المتغيرات الديناميكية المسموحة لهذا النص:</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {editingItem.definition.allowedVars.map((v) => (
                      <button
                        key={v}
                        type="button"
                        disabled={!canEdit}
                        onClick={() => insertVariable(v)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#244976]/40 bg-white hover:bg-[#EEF3F8] px-3 py-1.5 text-xs font-semibold text-[#0F2036]"
                      >
                        <span dir="ltr" className="font-mono text-[#244976]">
                          {`{${v}}`}
                        </span>
                        <span className="text-slate-600">
                          ({SITE_TEXT_VAR_META[v].labelAr})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Editor Input */}
              {modalTab === "ar" ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="site-text-ar-input"
                      className="font-semibold text-[#0F2036]"
                    >
                      النص بالعربية (نص عادي فقط بدون HTML)
                    </label>
                    <span
                      className={`font-mono tabular-nums ${
                        overLimitAr
                          ? "font-bold text-red-700"
                          : "text-slate-500"
                      }`}
                    >
                      {sanitizedAr.length} / {editingItem.definition.maxLength}
                    </span>
                  </div>

                  {editingItem.definition.kind === "line" ? (
                    <input
                      id="site-text-ar-input"
                      type="text"
                      disabled={!canEdit}
                      value={draftAr}
                      onChange={(e) => setDraftAr(e.target.value)}
                      className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                    />
                  ) : (
                    <textarea
                      id="site-text-ar-input"
                      rows={4}
                      disabled={!canEdit}
                      value={draftAr}
                      onChange={(e) => setDraftAr(e.target.value)}
                      className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm leading-relaxed text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                    />
                  )}

                  {badVarsAr.length > 0 && (
                    <p className="text-xs font-semibold text-red-700">
                      متغيرات غير مسموحة: {badVarsAr.join("، ")}
                    </p>
                  )}

                  <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600">
                        النص الافتراضي الأصلي (للمرجع):
                      </span>
                      {canEdit &&
                        draftAr !== editingItem.definition.defaultAr && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftAr(editingItem.definition.defaultAr)
                            }
                            className="inline-flex min-h-[36px] items-center text-xs font-semibold text-[#244976] hover:underline"
                          >
                            نسخ الافتراضي إلى المحرر
                          </button>
                        )}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      {editingItem.definition.defaultAr}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2" dir="ltr">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="site-text-en-input"
                      className="font-semibold text-[#0F2036]"
                    >
                      English Text (Plain text only, HTML stripped)
                    </label>
                    <span
                      className={`font-mono tabular-nums ${
                        overLimitEn
                          ? "font-bold text-red-700"
                          : "text-slate-500"
                      }`}
                    >
                      {sanitizedEn.length} / {editingItem.definition.maxLength}
                    </span>
                  </div>

                  {editingItem.definition.kind === "line" ? (
                    <input
                      id="site-text-en-input"
                      type="text"
                      disabled={!canEdit}
                      value={draftEn}
                      onChange={(e) => setDraftEn(e.target.value)}
                      className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                    />
                  ) : (
                    <textarea
                      id="site-text-en-input"
                      rows={4}
                      disabled={!canEdit}
                      value={draftEn}
                      onChange={(e) => setDraftEn(e.target.value)}
                      className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm leading-relaxed text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                    />
                  )}

                  {badVarsEn.length > 0 && (
                    <p className="text-xs font-semibold text-red-700">
                      Disallowed placeholders: {badVarsEn.join(", ")}
                    </p>
                  )}

                  <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-3 space-y-1.5 text-left">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600">
                        Original Default (Reference):
                      </span>
                      {canEdit &&
                        draftEn !== editingItem.definition.defaultEn && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftEn(editingItem.definition.defaultEn)
                            }
                            className="inline-flex min-h-[36px] items-center text-xs font-semibold text-[#244976] hover:underline"
                          >
                            Copy default
                          </button>
                        )}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      {editingItem.definition.defaultEn}
                    </p>
                  </div>
                </div>
              )}

              {/* Simple Live Preview */}
              <div className="rounded-md border border-[#DCE1E8] bg-white p-4 space-y-2">
                <p className="text-xs font-bold text-[#0F2036]">
                  معاينة العرض المباشر بالموقع (بعد التنظيف):
                </p>
                <div
                  dir={modalTab === "ar" ? "rtl" : "ltr"}
                  className={`rounded border border-[#DCE1E8] bg-[#F7F8FA] px-4 py-3 text-sm text-[#0F2036] whitespace-pre-line leading-relaxed ${
                    modalTab === "ar" ? "text-right" : "text-left"
                  }`}
                >
                  {interpolateSiteText(
                    modalTab === "ar"
                      ? sanitizedAr || editingItem.definition.defaultAr
                      : sanitizedEn || editingItem.definition.defaultEn,
                    previewSampleVars,
                    editingItem.definition.allowedVars
                  )}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE1E8] bg-[#F7F8FA] px-5 py-3.5">
              <div>
                {canEdit && editingItem.isModified && (
                  <button
                    type="button"
                    disabled={saving || resetBusyKey === editingItem.definition.key}
                    onClick={() => setResetConfirmItem(editingItem)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 text-xs font-semibold text-amber-900"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>استعادة الأصل</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={requestCloseModal}
                  className="inline-flex min-h-[44px] items-center rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-4 py-2 text-xs font-semibold text-[#0F2036]"
                >
                  إغلاق
                </button>
                {canEdit && (
                  <button
                    type="submit"
                    disabled={
                      saving ||
                      !supported ||
                      overLimitAr ||
                      overLimitEn ||
                      badVarsAr.length > 0 ||
                      badVarsEn.length > 0
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#244976] hover:bg-[#1B385C] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    <span>حفظ التعديلات</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Unsaved discard confirmation */}
      {discardConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F2036]/60 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-[#0F2036]">
              تعديلات غير محفوظة
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              لديك تعديلات لم تُحفظ في هذا النص. هل تريد تجاهلها وإغلاق نافذة
              التحرير؟
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDiscardConfirmOpen(false)}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#DCE1E8] bg-white px-4 py-2 text-xs font-semibold text-[#0F2036]"
              >
                متابعة التحرير
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiscardConfirmOpen(false);
                  setEditingItem(null);
                }}
                className="inline-flex min-h-[44px] items-center rounded-md bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-semibold text-white"
              >
                تجاهل وإغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset to default confirmation */}
      {resetConfirmItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F2036]/60 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-[#0F2036]">
              استعادة النص الأصلي
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              سيتم حذف التعديل المحفوظ للنص{" "}
              <strong className="text-[#0F2036]">
                «{resetConfirmItem.definition.labelAr}»
              </strong>{" "}
              والرجوع إلى القيمة الافتراضية في الكود بكلتا اللغتين.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmItem(null)}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#DCE1E8] bg-white px-4 py-2 text-xs font-semibold text-[#0F2036]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={resetBusyKey === resetConfirmItem.definition.key}
                onClick={() => handleResetItem(resetConfirmItem)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#244976] hover:bg-[#1B385C] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {resetBusyKey === resetConfirmItem.definition.key && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>تأكيد الاستعادة</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
