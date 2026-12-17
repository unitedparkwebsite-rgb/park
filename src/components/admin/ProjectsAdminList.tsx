"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  CITY_LABELS,
  SECTOR_CATEGORY_LABELS,
  type CityKey,
  type ProjectSectorCategory,
} from "@/data/projects";
import {
  formatNonJsonHttpError,
  parseSafeApiResponse,
} from "@/lib/http/safe-response";
import type {
  AdminProjectItem,
  AdminProjectOriginStatus,
} from "@/lib/validations/projects-cms";
import { formatGregorianDateAr } from "@/components/admin/admin-formatters";

const MIGRATION_REQUIRED_MESSAGE = "هذه الميزة تحتاج تحديث قاعدة البيانات";

const STATUS_BADGE_MAP: Record<
  AdminProjectOriginStatus,
  { label: string; badgeClass: string }
> = {
  original: {
    label: "أصلي",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  override: {
    label: "معدّل",
    badgeClass: "bg-blue-50 text-[#244976] border-blue-200",
  },
  custom: {
    label: "جديد",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  hidden: {
    label: "مخفي",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
};

export function ProjectsAdminList({
  initialItems,
  supported,
  totalPublicCount,
  originalCount,
  overrideCount,
  customCount,
  hiddenCount,
  userRole,
}: {
  initialItems: AdminProjectItem[];
  supported: boolean;
  totalPublicCount: number;
  originalCount: number;
  overrideCount: number;
  customCount: number;
  hiddenCount: number;
  userRole: "super_admin" | "admin" | "viewer";
}) {
  const router = useRouter();
  const isViewer = userRole === "viewer";

  const [items, setItems] = useState<AdminProjectItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState<CityKey | "all">("all");
  const [sectorFilter, setSectorFilter] = useState<ProjectSectorCategory | "all">(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | AdminProjectOriginStatus | "featured"
  >("all");
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Permanent delete modal (custom projects only)
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectItem | null>(
    null
  );
  const [confirmCodeInput, setConfirmCodeInput] = useState("");

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    if (!deleteTarget) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busyCode) {
        setDeleteTarget(null);
        setConfirmCodeInput("");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteTarget, busyCode]);

  const cityOptions = useMemo(() => {
    const present = new Set(items.map((i) => i.project.cityKey));
    return (Object.keys(CITY_LABELS) as CityKey[]).filter((k) =>
      present.has(k)
    );
  }, [items]);

  const sectorOptions = useMemo(() => {
    const present = new Set(items.map((i) => i.project.sectorCategory));
    return (Object.keys(SECTOR_CATEGORY_LABELS) as ProjectSectorCategory[]).filter(
      (k) => present.has(k)
    );
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      const p = it.project;
      if (cityFilter !== "all" && p.cityKey !== cityFilter) return false;
      if (sectorFilter !== "all" && p.sectorCategory !== sectorFilter) {
        return false;
      }
      if (statusFilter === "featured") {
        if (!p.featured || it.originStatus === "hidden") return false;
      } else if (statusFilter !== "all" && it.originStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.code.toLowerCase().includes(q) ||
        p.nameAr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.locationAr.toLowerCase().includes(q) ||
        p.locationEn.toLowerCase().includes(q)
      );
    });
  }, [items, search, cityFilter, sectorFilter, statusFilter]);

  async function handlePatchAction(
    item: AdminProjectItem,
    action: "hide" | "show" | "restore"
  ) {
    if (isViewer || busyCode || !supported) return;
    setBusyCode(item.project.code);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(item.project.code)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        }
      );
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

      setFeedback({
        type: "success",
        message: parsed.data.message || "تم تنفيذ العملية بنجاح.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم لتنفيذ العملية.",
      });
    } finally {
      setBusyCode(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || isViewer || busyCode || !supported) return;
    setBusyCode(deleteTarget.project.code);
    setFeedback(null);

    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(deleteTarget.project.code)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmCode: confirmCodeInput.trim() }),
        }
      );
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

      setItems((prev) =>
        prev.filter((i) => i.project.code !== deleteTarget.project.code)
      );
      setDeleteTarget(null);
      setConfirmCodeInput("");
      setFeedback({
        type: "success",
        message: parsed.data.message || "تم حذف المشروع نهائيًا.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء الحذف.",
      });
    } finally {
      setBusyCode(null);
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
            <strong>{MIGRATION_REQUIRED_MESSAGE}:</strong> جدول المشاريع
            (`site_projects`) وحاوية الصور (`project-images`) غير مضافة بعد في
            Supabase؛ تعرض اللوحة والموقع السجل الأصلي الموثق بأمان حتى تشغيل
            `admin_phase_c3.sql`.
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
            صلاحية المشاهدة (Viewer): يمكنك استعراض سجل المشاريع فقط دون إضافة أو
            تعديل أو إخفاء أو حذف.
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

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white rounded-md border border-[#DCE1E8] p-3.5 shadow-xs">
          <p className="text-xs text-slate-500">الظاهر بالموقع</p>
          <p className="mt-1 text-lg font-bold font-mono text-[#0F2036] tabular-nums">
            {totalPublicCount}
          </p>
        </div>
        <div className="bg-white rounded-md border border-[#DCE1E8] p-3.5 shadow-xs">
          <p className="text-xs text-slate-500">أصلي</p>
          <p className="mt-1 text-lg font-bold font-mono text-slate-700 tabular-nums">
            {originalCount}
          </p>
        </div>
        <div className="bg-white rounded-md border border-[#DCE1E8] p-3.5 shadow-xs">
          <p className="text-xs text-slate-500">معدّل</p>
          <p className="mt-1 text-lg font-bold font-mono text-[#244976] tabular-nums">
            {overrideCount}
          </p>
        </div>
        <div className="bg-white rounded-md border border-[#DCE1E8] p-3.5 shadow-xs">
          <p className="text-xs text-slate-500">جديد (مضاف)</p>
          <p className="mt-1 text-lg font-bold font-mono text-emerald-700 tabular-nums">
            {customCount}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-white rounded-md border border-[#DCE1E8] p-3.5 shadow-xs">
          <p className="text-xs text-slate-500">مخفي</p>
          <p className="mt-1 text-lg font-bold font-mono text-amber-700 tabular-nums">
            {hiddenCount}
          </p>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white rounded-md border border-[#DCE1E8] p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: `الكل (${items.length})` },
                { key: "original", label: `أصلي (${originalCount})` },
                { key: "override", label: `معدّل (${overrideCount})` },
                { key: "custom", label: `جديد (${customCount})` },
                { key: "hidden", label: `مخفي (${hiddenCount})` },
                { key: "featured", label: "المميزة" },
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
              href="/admin/content/projects/new"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#244976] hover:bg-[#1B385C] px-4 py-2 text-xs font-semibold text-white transition-colors shadow-xs shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة مشروع جديد</span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="relative sm:col-span-6">
            <Search className="h-4 w-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم المشروع أو الكود (مثل PRJ-01) أو المدينة..."
              className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] ps-10 pe-4 py-2 text-xs text-[#0F2036] placeholder:text-slate-400 focus:border-[#244976] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              aria-label="تصفية بالمدينة"
              value={cityFilter}
              onChange={(e) =>
                setCityFilter(e.target.value as CityKey | "all")
              }
              className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
            >
              <option value="all">جميع المدن</option>
              {cityOptions.map((ck) => (
                <option key={ck} value={ck}>
                  {CITY_LABELS[ck].ar}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              aria-label="تصفية بالقطاع"
              value={sectorFilter}
              onChange={(e) =>
                setSectorFilter(
                  e.target.value as ProjectSectorCategory | "all"
                )
              }
              className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
            >
              <option value="all">جميع القطاعات</option>
              {sectorOptions.map((sk) => (
                <option key={sk} value={sk}>
                  {SECTOR_CATEGORY_LABELS[sk].ar}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-1">
          <span>
            عرض{" "}
            <strong className="font-mono text-[#0F2036] tabular-nums">
              {filteredItems.length}
            </strong>{" "}
            من أصل{" "}
            <strong className="font-mono text-[#0F2036] tabular-nums">
              {items.length}
            </strong>{" "}
            مشروع في السجل
          </span>
          <span className="text-slate-500">
            ملاحظة: المشاريع الأصلية لا تُحذف نهائيًا من الكود، بل تُخفى أو
            تُستعاد نسختها الأصلية فقط.
          </span>
        </div>
      </div>

      {/* Table */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-md border border-[#DCE1E8] p-10 text-center shadow-xs">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF3F8] text-[#244976]">
            <Building2 className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-[#0F2036]">
            لا توجد مشاريع مطابقة للتصفية الحالية
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            جرّب مسح حقل البحث أو اختيار جميع المدن والقطاعات.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-md border border-[#DCE1E8] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[#DCE1E8] bg-[#F7F8FA] text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3 text-start whitespace-nowrap">
                    الكود والحالة
                  </th>
                  <th className="px-4 py-3 text-start">اسم المشروع</th>
                  <th className="px-4 py-3 text-start whitespace-nowrap">
                    المدينة والقطاع
                  </th>
                  <th className="px-4 py-3 text-end whitespace-nowrap">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE1E8] text-xs">
                {filteredItems.map((item) => {
                  const p = item.project;
                  const isBusy = busyCode === p.code;
                  const badgeMeta = STATUS_BADGE_MAP[item.originStatus];

                  return (
                    <tr
                      key={p.code}
                      className={`transition-colors ${
                        item.originStatus === "hidden"
                          ? "bg-amber-50/30"
                          : "hover:bg-[#F7F8FA]/70"
                      }`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          <span
                            dir="ltr"
                            className="font-mono font-bold text-[#0F2036]"
                          >
                            {p.code}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${badgeMeta.badgeClass}`}
                          >
                            {badgeMeta.label}
                          </span>
                          {p.featured && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                              <span>مميز</span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 min-w-[260px] align-top">
                        <Link
                          href={`/admin/content/projects/${encodeURIComponent(
                            p.code
                          )}`}
                          className="font-bold text-[#0F2036] hover:text-[#244976] block leading-relaxed"
                        >
                          {p.nameAr}
                        </Link>
                        <p
                          dir="ltr"
                          className="mt-0.5 text-xs text-slate-600 text-start"
                        >
                          {p.nameEn}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono" dir="ltr">
                            /{p.slug}
                          </span>
                          {item.updatedAt && (
                            <span>
                              • آخر تعديل:{" "}
                              {formatGregorianDateAr(item.updatedAt, {
                                short: true,
                              })}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap align-top">
                        <p className="font-semibold text-[#0F2036]">
                          {CITY_LABELS[p.cityKey]?.ar || p.locationAr}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          {SECTOR_CATEGORY_LABELS[p.sectorCategory]?.ar}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap align-top">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Link
                            href={`/admin/content/projects/${encodeURIComponent(
                              p.code
                            )}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#DCE1E8] bg-white hover:border-[#244976] hover:text-[#244976] text-xs font-semibold text-[#0F2036]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>{isViewer ? "عرض" : "تعديل"}</span>
                          </Link>

                          {!isViewer && supported && (
                            <>
                              {item.originStatus === "override" && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handlePatchAction(item, "restore")
                                  }
                                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-md border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-xs font-semibold text-[#244976] disabled:opacity-50 cursor-pointer"
                                >
                                  {isBusy ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <RotateCcw className="h-3.5 w-3.5" />
                                  )}
                                  <span>استعادة الأصل</span>
                                </button>
                              )}

                              {(item.originStatus === "original" ||
                                item.originStatus === "override") && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handlePatchAction(item, "hide")
                                  }
                                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-200 bg-amber-50/80 hover:bg-amber-100 text-xs font-semibold text-amber-900 disabled:opacity-50 cursor-pointer"
                                >
                                  {isBusy ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <EyeOff className="h-3.5 w-3.5" />
                                  )}
                                  <span>إخفاء</span>
                                </button>
                              )}

                              {item.originStatus === "hidden" && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handlePatchAction(item, "show")
                                  }
                                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-md border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 disabled:opacity-50 cursor-pointer"
                                >
                                  {isBusy ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Eye className="h-3.5 w-3.5" />
                                  )}
                                  <span>إظهار</span>
                                </button>
                              )}

                              {item.originStatus === "custom" && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setDeleteTarget(item);
                                    setConfirmCodeInput("");
                                  }}
                                  aria-label={`حذف ${p.code}`}
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-700 disabled:opacity-50 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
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

      {/* Permanent Delete Modal for Custom Projects */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-project-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-red-700">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h3
                  id="delete-project-title"
                  className="text-sm font-bold text-[#0F2036]"
                >
                  حذف مشروع مضاف نهائيًا
                </h3>
              </div>
              <button
                type="button"
                disabled={Boolean(busyCode)}
                onClick={() => {
                  setDeleteTarget(null);
                  setConfirmCodeInput("");
                }}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-700">
              سيتم حذف المشروع{" "}
              <strong className="text-[#0F2036]">
                {deleteTarget.project.nameAr}
              </strong>{" "}
              (<span className="font-mono">{deleteTarget.project.code}</span>)
              نهائيًا من قاعدة البيانات والموقع العام. لتأكيد الحذف، اكتب الكود{" "}
              <strong className="font-mono text-red-700" dir="ltr">
                {deleteTarget.project.code}
              </strong>{" "}
              أدناه:
            </p>

            <input
              type="text"
              dir="ltr"
              value={confirmCodeInput}
              onChange={(e) => setConfirmCodeInput(e.target.value)}
              placeholder={deleteTarget.project.code}
              className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-mono text-[#0F2036] focus:border-red-500 focus:bg-white focus:outline-none"
            />

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={Boolean(busyCode)}
                onClick={() => {
                  setDeleteTarget(null);
                  setConfirmCodeInput("");
                }}
                className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white text-xs font-semibold text-[#0F2036] hover:bg-[#F7F8FA] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={
                  Boolean(busyCode) ||
                  confirmCodeInput.trim().toUpperCase() !==
                    deleteTarget.project.code.toUpperCase()
                }
                onClick={handleConfirmDelete}
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {busyCode === deleteTarget.project.code && (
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
