"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Handshake,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  formatNonJsonHttpError,
  parseSafeApiResponse,
} from "@/lib/http/safe-response";
import {
  PARTNER_GROUP_META,
  PARTNER_GROUP_TYPES,
  getAdminPartnerDisplayName,
  resolvePartnerImageSrc,
  type AdminPartnerItem,
  type AdminPartnerOriginStatus,
  type PartnerGroupType,
} from "@/lib/validations/partners-cms";
import { formatGregorianDateAr } from "@/components/admin/admin-formatters";

const MIGRATION_REQUIRED_MESSAGE = "هذه الميزة تحتاج تحديث قاعدة البيانات";

const STATUS_BADGE_MAP: Record<
  AdminPartnerOriginStatus,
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

export function PartnersAdminList({
  initialItems,
  supported,
  totalPublicCount,
  originalCount,
  overrideCount,
  customCount,
  hiddenCount,
  groupCounts,
  canEdit,
}: {
  initialItems: AdminPartnerItem[];
  supported: boolean;
  totalPublicCount: number;
  originalCount: number;
  overrideCount: number;
  customCount: number;
  hiddenCount: number;
  groupCounts: Record<
    PartnerGroupType,
    { total: number; publicCount: number; hiddenCount: number }
  >;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [activeGroup, setActiveGroup] = useState<PartnerGroupType | "all">(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<
    AdminPartnerOriginStatus | "all"
  >("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<AdminPartnerItem | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [restoreTarget, setRestoreTarget] = useState<AdminPartnerItem | null>(
    null
  );

  const q = query.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    return initialItems.filter((item) => {
      if (activeGroup !== "all" && item.groupType !== activeGroup) return false;
      if (statusFilter !== "all" && item.originStatus !== statusFilter)
        return false;
      if (!q) return true;

      const names = getAdminPartnerDisplayName(item.groupType, item.record);
      const rec = item.record as unknown as Record<string, unknown>;
      const catOrRole = [
        typeof rec.categoryAr === "string" ? rec.categoryAr : "",
        typeof rec.categoryEn === "string" ? rec.categoryEn : "",
        typeof rec.roleAr === "string" ? rec.roleAr : "",
        typeof rec.roleEn === "string" ? rec.roleEn : "",
      ].join(" ");
      const hay = `${item.id} ${names.ar} ${names.en} ${catOrRole}`.toLowerCase();
      return hay.includes(q);
    });
  }, [initialItems, activeGroup, statusFilter, q]);

  async function handleVisibilityAction(
    item: AdminPartnerItem,
    action: "hide" | "restore"
  ) {
    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/partners/${encodeURIComponent(item.id)}`,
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
        const msg =
          parsed.data?.message ||
          formatNonJsonHttpError(res.status, "ar") ||
          "تعذر تنفيذ العملية";
        setFeedback({ type: "error", text: msg });
        return;
      }

      setFeedback({
        type: "success",
        text: parsed.data.message || "تم تحديث حالة السجل بنجاح.",
      });
      setRestoreTarget(null);
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر الاتصال بالخادم لتحديث السجل.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/partners/${encodeURIComponent(deleteTarget.id)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmId: confirmDeleteId.trim() }),
        }
      );
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);
      if (!parsed.ok || !parsed.data?.success) {
        const msg =
          parsed.data?.message ||
          formatNonJsonHttpError(res.status, "ar") ||
          "تعذر حذف السجل";
        setFeedback({ type: "error", text: msg });
        return;
      }

      setFeedback({
        type: "success",
        text: parsed.data.message || "تم حذف السجل نهائيًا.",
      });
      setDeleteTarget(null);
      setConfirmDeleteId("");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر الاتصال بالخادم لإتمام الحذف.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const addHref =
    activeGroup !== "all"
      ? `/admin/content/partners/new?group=${activeGroup}`
      : "/admin/content/partners/new";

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
              site_partners
            </span>{" "}
            أو حاوية{" "}
            <span dir="ltr" className="font-mono font-semibold">
              partner-images
            </span>{" "}
            غير مضافة بعد. يعرض الموقع العام السجلات الأساسية من الكود بشكل آمن
            حتى تنفيذ ملف SQL الخاص بالمرحلة C4.
          </span>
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

      {/* Summary metrics strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-slate-600">الظاهر بالموقع</p>
          <p className="mt-1 font-mono text-lg font-bold text-[#0F2036] tabular-nums">
            {totalPublicCount}
          </p>
        </div>
        <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-slate-600">سجلات أصلية</p>
          <p className="mt-1 font-mono text-lg font-bold text-slate-700 tabular-nums">
            {originalCount}
          </p>
        </div>
        <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-slate-600">معدّلة من اللوحة</p>
          <p className="mt-1 font-mono text-lg font-bold text-[#244976] tabular-nums">
            {overrideCount}
          </p>
        </div>
        <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-slate-600">مضافة حديثًا</p>
          <p className="mt-1 font-mono text-lg font-bold text-emerald-700 tabular-nums">
            {customCount}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-md border border-[#DCE1E8] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-slate-600">مخفية عن الموقع</p>
          <p className="mt-1 font-mono text-lg font-bold text-amber-700 tabular-nums">
            {hiddenCount}
          </p>
        </div>
      </div>

      {/* Policy note */}
      <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-4 py-3 text-xs text-[#3B4859] leading-relaxed">
        السجلات الأصلية محفوظة في الكود ويمكن تعديلها أو إخفاؤها أو استعادة
        نسختها الأصلية في أي وقت (لا تُحذف نهائيًا)، بينما السجلات الجديدة
        المضافة من لوحة التحكم يمكن حذفها نهائيًا بعد تأكيد المعرّف.
      </div>

      {/* Toolbar: Group Tabs + Search + Add button */}
      <div className="rounded-md border border-[#DCE1E8] bg-white p-4 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Group Tabs */}
          <div
            role="tablist"
            aria-label="مجموعات الشركاء والعملاء"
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
                  : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036] hover:border-[#244976]/60"
              }`}
            >
              <span>الكل</span>
              <span className="font-mono text-xs tabular-nums">
                ({initialItems.length})
              </span>
            </button>

            {PARTNER_GROUP_TYPES.map((g) => {
              const selected = activeGroup === g;
              const counts = groupCounts[g];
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
                      : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036] hover:border-[#244976]/60"
                  }`}
                >
                  <span>{PARTNER_GROUP_META[g].labelAr}</span>
                  <span className="font-mono text-xs tabular-nums">
                    ({counts.total})
                  </span>
                </button>
              );
            })}
          </div>

          {canEdit && (
            <Link
              href={addHref}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md bg-[#244976] hover:bg-[#1B385C] px-4 py-2 text-xs font-semibold text-white transition-colors motion-reduce:transition-none shadow-xs"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة شريك / عميل</span>
            </Link>
          )}
        </div>

        {/* Search + Status filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-[#DCE1E8]/80">
          <div className="relative w-full md:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-3 h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالاسم العربي أو الإنجليزي أو المعرّف..."
              aria-label="بحث في الشركاء والعملاء"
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
                ["all", "كل الحالات"],
                ["original", "أصلي"],
                ["override", "معدّل"],
                ["custom", "جديد"],
                ["hidden", "مخفي"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`inline-flex min-h-[44px] items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-colors motion-reduce:transition-none ${
                  statusFilter === key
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

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
        <span>
          عرض{" "}
          <strong className="font-mono text-[#0F2036] tabular-nums">
            {filteredItems.length}
          </strong>{" "}
          من أصل{" "}
          <strong className="font-mono text-[#0F2036] tabular-nums">
            {initialItems.length}
          </strong>{" "}
          سجل
        </span>
        {(query || activeGroup !== "all" || statusFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveGroup("all");
              setStatusFilter("all");
            }}
            className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#244976] hover:underline"
          >
            إعادة تعيين الفلاتر
          </button>
        )}
      </div>

      {/* Cards list */}
      {filteredItems.length === 0 ? (
        <div className="rounded-md border border-[#DCE1E8] bg-white p-10 text-center shadow-xs">
          <Handshake className="h-8 w-8 mx-auto text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-[#0F2036]">
            لا توجد سجلات مطابقة لمعايير التصفية الحالية
          </p>
          <p className="mt-1 text-xs text-slate-500">
            جرّب تغيير كلمة البحث أو التبويب أو إضافة سجل جديد.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const names = getAdminPartnerDisplayName(
              item.groupType,
              item.record
            );
            const rec = item.record as unknown as Record<string, unknown>;
            const rawLogo = typeof rec.logo === "string" ? rec.logo : "";
            const resolvedLogo = resolvePartnerImageSrc(rawLogo);
            const monogram =
              typeof rec.monogram === "string" ? rec.monogram : "";
            const subtitleAr =
              typeof rec.roleAr === "string"
                ? rec.roleAr
                : typeof rec.categoryAr === "string"
                  ? rec.categoryAr
                  : "";
            const statusMeta = STATUS_BADGE_MAP[item.originStatus];
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-md border bg-white p-4 shadow-xs flex flex-col justify-between gap-4 transition-colors motion-reduce:transition-none ${
                  item.originStatus === "hidden"
                    ? "border-amber-200 bg-amber-50/20"
                    : "border-[#DCE1E8] hover:border-[#244976]/50"
                }`}
              >
                <div className="space-y-3">
                  {/* Header row: group + origin badge */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-2.5 py-1 text-xs font-medium text-[#0F2036]">
                      {PARTNER_GROUP_META[item.groupType].singularAr}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  {/* Logo / Monogram + Names */}
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-20 shrink-0 rounded-md border border-[#DCE1E8] bg-white flex items-center justify-center p-1.5 overflow-hidden">
                      {resolvedLogo.isValid ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={resolvedLogo.src}
                          alt={names.ar}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-bold text-[#244976] truncate px-1"
                        >
                          {monogram || item.id.slice(0, 6).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-[#0F2036] line-clamp-2 leading-snug">
                        {names.ar}
                      </h3>
                      <p
                        dir="ltr"
                        className="mt-0.5 text-xs text-slate-600 truncate text-right"
                      >
                        {names.en}
                      </p>
                    </div>
                  </div>

                  {subtitleAr && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {subtitleAr}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-2 border-t border-[#DCE1E8]/70">
                    <span dir="ltr" className="font-mono truncate">
                      {item.id}
                    </span>
                    {item.updatedAt && (
                      <span className="shrink-0">
                        {formatGregorianDateAr(item.updatedAt, { short: true })}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#DCE1E8]/70">
                  <Link
                    href={`/admin/content/partners/${encodeURIComponent(item.id)}`}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] hover:bg-[#EEF3F8] hover:border-[#244976]/40 px-3 py-2 text-xs font-semibold text-[#0F2036] transition-colors motion-reduce:transition-none"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#244976]" />
                    <span>{canEdit ? "تعديل" : "عرض"}</span>
                  </Link>

                  {canEdit &&
                    (item.originStatus === "original" ||
                      item.originStatus === "override") && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleVisibilityAction(item, "hide")}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900 transition-colors motion-reduce:transition-none disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                        <span>إخفاء</span>
                      </button>
                    )}

                  {canEdit && item.originStatus === "hidden" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleVisibilityAction(item, "restore")}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-900 transition-colors motion-reduce:transition-none disabled:opacity-60"
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      <span>إظهار</span>
                    </button>
                  )}

                  {canEdit && item.originStatus === "override" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setRestoreTarget(item)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#244976] transition-colors motion-reduce:transition-none disabled:opacity-60"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>استعادة الأصل</span>
                    </button>
                  )}

                  {canEdit && item.originStatus === "custom" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setDeleteTarget(item);
                        setConfirmDeleteId("");
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-2 text-xs font-semibold text-red-800 transition-colors motion-reduce:transition-none disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Restore Original confirmation modal */}
      {restoreTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-partner-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <h3
              id="restore-partner-title"
              className="text-base font-bold text-[#0F2036]"
            >
              استعادة النسخة الأصلية
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              سيتم حذف التعديلات المحفوظة على{" "}
              <strong className="text-[#0F2036]">
                {
                  getAdminPartnerDisplayName(
                    restoreTarget.groupType,
                    restoreTarget.record
                  ).ar
                }
              </strong>{" "}
              والعودة إلى البيانات الأصلية المخزنة في الكود.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRestoreTarget(null)}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-4 py-2 text-xs font-semibold text-[#0F2036]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={busyId === restoreTarget.id}
                onClick={() => handleVisibilityAction(restoreTarget, "restore")}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#244976] hover:bg-[#1B385C] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {busyId === restoreTarget.id && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>تأكيد الاستعادة</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Delete confirmation modal (custom records only) */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-partner-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-red-200 bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h3 id="delete-partner-title" className="text-base font-bold">
                تأكيد الحذف النهائي
              </h3>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              هذا الإجراء نهائي ولا يمكن التراجع عنه. لحذف السجل{" "}
              <strong>
                {
                  getAdminPartnerDisplayName(
                    deleteTarget.groupType,
                    deleteTarget.record
                  ).ar
                }
              </strong>
              ، اكتب المعرّف التالي للتأكيد:
            </p>
            <div
              dir="ltr"
              className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 font-mono text-xs font-bold text-[#0F2036] select-all text-center"
            >
              {deleteTarget.id}
            </div>
            <input
              type="text"
              dir="ltr"
              value={confirmDeleteId}
              onChange={(e) => setConfirmDeleteId(e.target.value)}
              placeholder={deleteTarget.id}
              className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm font-mono text-[#0F2036] focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setConfirmDeleteId("");
                }}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-4 py-2 text-xs font-semibold text-[#0F2036]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={
                  busyId === deleteTarget.id ||
                  confirmDeleteId.trim().toLowerCase() !==
                    deleteTarget.id.toLowerCase()
                }
                onClick={handleConfirmDelete}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-red-700 hover:bg-red-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {busyId === deleteTarget.id && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>حذف نهائي</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
