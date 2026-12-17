"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type {
  BrandAuthStatus,
  EntityVerificationStatus,
} from "@/data/company";
import {
  formatNonJsonHttpError,
  parseSafeApiResponse,
} from "@/lib/http/safe-response";
import {
  BRAND_AUTH_STATUS_OPTIONS,
  ENTITY_VERIFICATION_STATUS_OPTIONS,
  PARTNER_GROUP_META,
  PARTNER_GROUP_TYPES,
  entityRecordToFormPayload,
  formatSourcePagesInput,
  generatePartnerId,
  parseSourcePagesInput,
  resolvePartnerImageSrc,
  type AdminPartnerItem,
  type PartnerFormPayload,
  type PartnerGroupType,
} from "@/lib/validations/partners-cms";

const MIGRATION_REQUIRED_MESSAGE = "هذه الميزة تحتاج تحديث قاعدة البيانات";

function createEmptyPayload(groupType: PartnerGroupType): PartnerFormPayload {
  if (groupType === "manufacturer") {
    return {
      groupType: "manufacturer",
      name: "",
      nameAr: "",
      roleEn: "",
      roleAr: "",
      summaryEn: "",
      summaryAr: "",
      logo: "",
      darkLogoBg: false,
      authStatus: "active-verified",
      statusBadgeEn: "Authorized Partner",
      statusBadgeAr: "شريك معتمد",
      docNoteEn: "",
      docNoteAr: "",
      sourcePages: [],
      verificationStatus: "pdf-logo-and-record",
    };
  }
  if (groupType === "client") {
    return {
      groupType: "client",
      nameEn: "",
      nameAr: "",
      categoryEn: "",
      categoryAr: "",
      badgeEn: "",
      badgeAr: "",
      logo: "",
      sourcePages: [],
      verificationStatus: "pdf-logo-and-record",
    };
  }
  return {
    groupType,
    nameEn: "",
    nameAr: "",
    categoryEn: "",
    categoryAr: "",
    relationshipEn: "",
    relationshipAr: "",
    cardNoteEn: "",
    cardNoteAr: "",
    logo: "",
    monogram: "",
    verifiedVia: "",
    sourcePages: [],
    verificationStatus: "corporate-track-record",
  };
}

export function PartnerEditorForm({
  mode,
  initialGroup = "manufacturer",
  initialItem,
  supported,
  canEdit,
}: {
  mode: "create" | "edit";
  initialGroup?: PartnerGroupType;
  initialItem?: AdminPartnerItem;
  supported: boolean;
  canEdit: boolean;
}) {
  const router = useRouter();
  const initialGroupResolved: PartnerGroupType =
    mode === "edit" && initialItem ? initialItem.groupType : initialGroup;

  const [payload, setPayload] = useState<PartnerFormPayload>(() =>
    mode === "edit" && initialItem
      ? entityRecordToFormPayload(initialItem.groupType, initialItem.record)
      : createEmptyPayload(initialGroupResolved)
  );
  const [partnerKey, setPartnerKey] = useState<string>(
    mode === "edit" && initialItem ? initialItem.id : ""
  );
  const [keyManuallyEdited, setKeyManuallyEdited] = useState(mode === "edit");
  const [sourcePagesText, setSourcePagesText] = useState<string>(() =>
    formatSourcePagesInput(payload.sourcePages)
  );

  const [langTab, setLangTab] = useState<"ar" | "en">("ar");
  const [previewLang, setPreviewLang] = useState<"ar" | "en">("ar");
  const [isDirty, setIsDirty] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTypedId, setDeleteTypedId] = useState("");
  const [restoreConfirmOpen, setRestoreConfirmOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  function updateField<K extends string>(key: K, value: unknown) {
    setPayload((prev) => ({ ...prev, [key]: value }) as PartnerFormPayload);
    setIsDirty(true);
  }

  function handleGroupSwitch(nextGroup: PartnerGroupType) {
    if (mode !== "create" || nextGroup === payload.groupType) return;
    const fresh = createEmptyPayload(nextGroup);
    setPayload(fresh);
    setSourcePagesText("");
    setFeedback(null);
    setIsDirty(true);
  }

  function handleEnglishNameChange(nextEn: string) {
    if (payload.groupType === "manufacturer") {
      updateField("name", nextEn);
    } else {
      updateField("nameEn", nextEn);
    }
    if (mode === "create" && !keyManuallyEdited) {
      const arName = payload.nameAr || "";
      setPartnerKey(
        nextEn.trim() ? generatePartnerId(nextEn, arName, payload.groupType) : ""
      );
    }
  }

  async function handleLogoUpload(file: File) {
    if (!canEdit) return;
    setUploading(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/partners/upload-image", {
        method: "POST",
        body: formData,
      });
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        proxyUrl?: string;
        message?: string;
      }>(res);
      if (!parsed.ok || !parsed.data?.success || !parsed.data.proxyUrl) {
        setFeedback({
          type: "error",
          text:
            parsed.data?.message ||
            formatNonJsonHttpError(res.status, "ar") ||
            "تعذر رفع الشعار",
        });
        return;
      }
      updateField("logo", parsed.data.proxyUrl);
      setFeedback({
        type: "success",
        text: "تم رفع الشعار بنجاح. اضغط حفظ لتثبيت التغيير في الموقع.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر الاتصال بالخادم أثناء رفع الشعار.",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setFeedback(null);

    const preparedPayload: PartnerFormPayload = {
      ...payload,
      sourcePages: parseSourcePagesInput(sourcePagesText),
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/partners"
          : `/api/admin/partners/${encodeURIComponent(initialItem!.id)}`;
      const method = mode === "create" ? "POST" : "PUT";
      const bodyPayload =
        mode === "create"
          ? {
              ...(partnerKey.trim() ? { partnerKey: partnerKey.trim() } : {}),
              data: preparedPayload,
            }
          : { data: preparedPayload };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        id?: string;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setFeedback({
          type: "error",
          text:
            parsed.data?.message ||
            formatNonJsonHttpError(res.status, "ar") ||
            "تعذر حفظ البيانات",
        });
        return;
      }

      setIsDirty(false);
      setFeedback({
        type: "success",
        text: parsed.data.message || "تم الحفظ بنجاح.",
      });

      if (mode === "create" && parsed.data.id) {
        router.push(
          `/admin/content/partners/${encodeURIComponent(parsed.data.id)}`
        );
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر الاتصال بالخادم أثناء الحفظ.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleVisibilityAction(action: "hide" | "restore") {
    if (mode !== "edit" || !initialItem || !canEdit) return;
    setActionBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/partners/${encodeURIComponent(initialItem.id)}`,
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
          text:
            parsed.data?.message ||
            formatNonJsonHttpError(res.status, "ar") ||
            "تعذر تنفيذ الإجراء",
        });
        return;
      }

      setIsDirty(false);
      setRestoreConfirmOpen(false);
      setFeedback({
        type: "success",
        text: parsed.data.message || "تم تحديث حالة السجل.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر الاتصال بالخادم.",
      });
    } finally {
      setActionBusy(false);
    }
  }

  async function handlePermanentDelete() {
    if (mode !== "edit" || !initialItem || !canEdit) return;
    setActionBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/partners/${encodeURIComponent(initialItem.id)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmId: deleteTypedId.trim() }),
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
            "تعذر حذف السجل",
        });
        return;
      }

      setIsDirty(false);
      router.push("/admin/content/partners");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "تعذر الاتصال بالخادم أثناء الحذف.",
      });
    } finally {
      setActionBusy(false);
    }
  }

  const resolvedPreviewLogo = resolvePartnerImageSrc(payload.logo);
  const previewIsRtl = previewLang === "ar";
  const previewPrimaryName = (() => {
    if (payload.groupType === "manufacturer") {
      return previewIsRtl
        ? payload.nameAr || payload.name || "اسم الشريك"
        : payload.name || "Partner Name";
    }
    return previewIsRtl
      ? payload.nameAr || "اسم الجهة"
      : payload.nameEn || "Entity Name";
  })();
  const previewSecondaryName = (() => {
    if (payload.groupType === "manufacturer") {
      return previewIsRtl ? payload.name : payload.nameAr;
    }
    return previewIsRtl ? payload.nameEn : payload.nameAr;
  })();

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5"
    >
      {!supported && (
        <div
          role="status"
          className="flex items-start sm:items-center gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-950 shadow-xs"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>{MIGRATION_REQUIRED_MESSAGE}:</strong> تعذّر العثور على جدول{" "}
            <span dir="ltr" className="font-mono font-semibold">
              site_partners
            </span>{" "}
            أو حاوية{" "}
            <span dir="ltr" className="font-mono font-semibold">
              partner-images
            </span>
            . نفّذ ملف SQL الخاص بالمرحلة C4 قبل حفظ التعديلات.
          </span>
        </div>
      )}

      {!canEdit && (
        <div className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-4 py-3 text-xs text-[#3B4859]">
          حسابك بصلاحية المشاهدة (Viewer) فقط؛ يمكنك معاينة الحقول دون الحفظ أو
          التعديل.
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

      {/* Top Navigation & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DCE1E8] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {isDirty ? (
            <button
              type="button"
              onClick={() => setLeaveConfirmOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-3.5 py-2 text-xs font-semibold text-[#0F2036]"
            >
              <ArrowRight className="h-4 w-4 text-[#244976]" />
              <span>العودة للقائمة</span>
            </button>
          ) : (
            <Link
              href="/admin/content/partners"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-3.5 py-2 text-xs font-semibold text-[#0F2036]"
            >
              <ArrowRight className="h-4 w-4 text-[#244976]" />
              <span>العودة للقائمة</span>
            </Link>
          )}

          <span className="inline-flex min-h-[36px] items-center rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-1 text-xs font-semibold text-[#244976]">
            {PARTNER_GROUP_META[payload.groupType].singularAr}
          </span>

          {mode === "edit" && initialItem && (
            <span dir="ltr" className="font-mono text-xs text-slate-600">
              ID: {initialItem.id}
            </span>
          )}
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            {mode === "edit" && initialItem && initialItem.baseRecord && (
              <>
                {initialItem.originStatus === "hidden" ? (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleVisibilityAction("restore")}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-semibold text-emerald-900 disabled:opacity-60"
                  >
                    <Eye className="h-4 w-4" />
                    <span>إظهار واستعادة الأصل</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleVisibilityAction("hide")}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 text-xs font-semibold text-amber-900 disabled:opacity-60"
                  >
                    <EyeOff className="h-4 w-4" />
                    <span>إخفاء من الموقع</span>
                  </button>
                )}

                {initialItem.originStatus === "override" && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => setRestoreConfirmOpen(true)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-3.5 py-2 text-xs font-semibold text-[#244976] disabled:opacity-60"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>استعادة الأصل</span>
                  </button>
                )}
              </>
            )}

            {mode === "edit" &&
              initialItem &&
              !initialItem.baseRecord &&
              initialItem.originStatus === "custom" && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => {
                    setDeleteTypedId("");
                    setDeleteConfirmOpen(true);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-red-300 bg-red-50 hover:bg-red-100 px-3.5 py-2 text-xs font-semibold text-red-800 disabled:opacity-60"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>حذف نهائي</span>
                </button>
              )}

            <button
              type="submit"
              disabled={saving || !supported}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#244976] hover:bg-[#1B385C] px-5 py-2 text-xs font-semibold text-white shadow-xs disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{mode === "create" ? "إضافة وحفظ" : "حفظ التعديلات"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Group Selector in Create Mode */}
      {mode === "create" && (
        <div className="rounded-md border border-[#DCE1E8] bg-white p-4 shadow-xs space-y-3">
          <p className="text-xs font-bold text-[#0F2036]">
            اختر المجموعة التي ينتمي إليها السجل:
          </p>
          <div className="flex flex-wrap gap-2">
            {PARTNER_GROUP_TYPES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleGroupSwitch(g)}
                className={`inline-flex min-h-[44px] items-center rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  payload.groupType === g
                    ? "border-[#244976] bg-[#244976] text-white"
                    : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036] hover:border-[#244976]/50"
                }`}
              >
                {PARTNER_GROUP_META[g].labelAr}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-600">
            {PARTNER_GROUP_META[payload.groupType].descriptionAr}
          </p>
        </div>
      )}

      {/* Main Editor Grid: Form Fields + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Right Main Form (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Language Tabs Card */}
          <div className="rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-[#DCE1E8] pb-3 flex-wrap">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLangTab("ar")}
                  className={`inline-flex min-h-[44px] items-center rounded-md border px-4 py-2 text-xs font-semibold transition-colors ${
                    langTab === "ar"
                      ? "border-[#244976] bg-[#244976] text-white"
                      : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036]"
                  }`}
                >
                  المحتوى العربي
                </button>
                <button
                  type="button"
                  onClick={() => setLangTab("en")}
                  className={`inline-flex min-h-[44px] items-center rounded-md border px-4 py-2 text-xs font-semibold transition-colors ${
                    langTab === "en"
                      ? "border-[#244976] bg-[#244976] text-white"
                      : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036]"
                  }`}
                >
                  English Content
                </button>
              </div>
              {isDirty && (
                <span className="text-xs font-semibold text-amber-700">
                  تعديلات غير محفوظة
                </span>
              )}
            </div>

            {/* Arabic Tab */}
            {langTab === "ar" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                    الاسم بالعربية{" "}
                    {payload.groupType !== "manufacturer" && (
                      <span className="text-red-600">*</span>
                    )}
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={payload.nameAr ?? ""}
                    onChange={(e) => updateField("nameAr", e.target.value)}
                    placeholder="مثال: أرامكو السعودية"
                    className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                  />
                </div>

                {payload.groupType === "manufacturer" ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        الدور / مجال الشراكة بالعربية{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.roleAr}
                        onChange={(e) => updateField("roleAr", e.target.value)}
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        شارة الحالة بالعربية{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.statusBadgeAr}
                        onChange={(e) =>
                          updateField("statusBadgeAr", e.target.value)
                        }
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        الوصف المختصر بالعربية{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        rows={4}
                        disabled={!canEdit}
                        value={payload.summaryAr}
                        onChange={(e) =>
                          updateField("summaryAr", e.target.value)
                        }
                        className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        ملاحظة توثيقية بالعربية (اختياري)
                      </label>
                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        value={payload.docNoteAr ?? ""}
                        onChange={(e) =>
                          updateField("docNoteAr", e.target.value)
                        }
                        className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                  </>
                ) : payload.groupType === "client" ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        التصنيف / القطاع بالعربية{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.categoryAr}
                        onChange={(e) =>
                          updateField("categoryAr", e.target.value)
                        }
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        الشارة العلوية بالعربية (اختياري)
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.badgeAr ?? ""}
                        onChange={(e) => updateField("badgeAr", e.target.value)}
                        placeholder="مثال: قطاع الطاقة والبنية التحتية"
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        القطاع / التخصص بالعربية{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.categoryAr}
                        onChange={(e) =>
                          updateField("categoryAr", e.target.value)
                        }
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        طبيعة العلاقة والتعاون بالعربية{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        rows={4}
                        disabled={!canEdit}
                        value={payload.relationshipAr}
                        onChange={(e) =>
                          updateField("relationshipAr", e.target.value)
                        }
                        className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        ملاحظة البطاقة بالعربية (اختياري)
                      </label>
                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        value={payload.cardNoteAr ?? ""}
                        onChange={(e) =>
                          updateField("cardNoteAr", e.target.value)
                        }
                        className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* English Tab */}
            {langTab === "en" && (
              <div className="space-y-4" dir="ltr">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                    English Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={
                      payload.groupType === "manufacturer"
                        ? payload.name
                        : payload.nameEn
                    }
                    onChange={(e) => handleEnglishNameChange(e.target.value)}
                    placeholder="e.g. Grundfos Pumps"
                    className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                  />
                </div>

                {payload.groupType === "manufacturer" ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Role / Partnership Scope (EN){" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.roleEn}
                        onChange={(e) => updateField("roleEn", e.target.value)}
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Status Badge (EN) <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.statusBadgeEn}
                        onChange={(e) =>
                          updateField("statusBadgeEn", e.target.value)
                        }
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Summary (EN) <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        rows={4}
                        disabled={!canEdit}
                        value={payload.summaryEn}
                        onChange={(e) =>
                          updateField("summaryEn", e.target.value)
                        }
                        className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Documentation Note (EN, optional)
                      </label>
                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        value={payload.docNoteEn ?? ""}
                        onChange={(e) =>
                          updateField("docNoteEn", e.target.value)
                        }
                        className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                  </>
                ) : payload.groupType === "client" ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Category (EN) <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.categoryEn}
                        onChange={(e) =>
                          updateField("categoryEn", e.target.value)
                        }
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Badge (EN, optional)
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.badgeEn ?? ""}
                        onChange={(e) => updateField("badgeEn", e.target.value)}
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Category (EN) <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={payload.categoryEn}
                        onChange={(e) =>
                          updateField("categoryEn", e.target.value)
                        }
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Relationship Scope (EN){" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        rows={4}
                        disabled={!canEdit}
                        value={payload.relationshipEn}
                        onChange={(e) =>
                          updateField("relationshipEn", e.target.value)
                        }
                        className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5 text-left">
                        Card Note (EN, optional)
                      </label>
                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        value={payload.cardNoteEn ?? ""}
                        onChange={(e) =>
                          updateField("cardNoteEn", e.target.value)
                        }
                        className="w-full rounded-md border border-[#DCE1E8] bg-white p-3 text-sm text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Shared Technical & Governance Settings */}
          <div className="rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#0F2036] border-b border-[#DCE1E8] pb-2.5">
              إعدادات التصنيف والتوثيق والمعرّف
            </h2>

            {mode === "create" && (
              <div>
                <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                  المعرّف الفريد (Slug / ID)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  disabled={!canEdit}
                  value={partnerKey}
                  onChange={(e) => {
                    setKeyManuallyEdited(true);
                    setPartnerKey(e.target.value.toLowerCase());
                    setIsDirty(true);
                  }}
                  placeholder="يُولّد تلقائيًا من الاسم إن تُرك فارغًا"
                  className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm font-mono text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                />
                <p className="mt-1 text-xs text-slate-500">
                  أحرف إنجليزية صغيرة وأرقام وشرطات فقط (لا يتغير بعد الحفظ).
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {payload.groupType === "manufacturer" && (
                <div>
                  <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                    حالة الاعتماد / التوريد
                  </label>
                  <select
                    disabled={!canEdit}
                    value={payload.authStatus}
                    onChange={(e) =>
                      updateField(
                        "authStatus",
                        e.target.value as BrandAuthStatus
                      )
                    }
                    className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-xs font-semibold text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                  >
                    {BRAND_AUTH_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.labelAr}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                  حالة التوثيق المرجعي
                </label>
                <select
                  disabled={!canEdit}
                  value={payload.verificationStatus}
                  onChange={(e) =>
                    updateField(
                      "verificationStatus",
                      e.target.value as EntityVerificationStatus
                    )
                  }
                  className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-xs font-semibold text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                >
                  {ENTITY_VERIFICATION_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.labelAr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                  أرقام الصفحات المرجعية (اختياري)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  disabled={!canEdit}
                  value={sourcePagesText}
                  onChange={(e) => {
                    setSourcePagesText(e.target.value);
                    updateField(
                      "sourcePages",
                      parseSourcePagesInput(e.target.value)
                    );
                  }}
                  placeholder="215, 240, 249"
                  className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm font-mono text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                />
              </div>

              {payload.groupType !== "manufacturer" &&
                payload.groupType !== "client" && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        الاختصار (Monogram) عند غياب الشعار
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        disabled={!canEdit}
                        value={payload.monogram ?? ""}
                        onChange={(e) =>
                          updateField("monogram", e.target.value)
                        }
                        placeholder="e.g. ACE"
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm font-mono text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                        مرجع التحقق (Verified Via، اختياري)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        disabled={!canEdit}
                        value={payload.verifiedVia ?? ""}
                        onChange={(e) =>
                          updateField("verifiedVia", e.target.value)
                        }
                        placeholder="p.215, p.240–242"
                        className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm font-mono text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
                      />
                    </div>
                  </>
                )}

              {payload.groupType === "manufacturer" && (
                <div className="flex items-center gap-2.5 sm:col-span-2 pt-1">
                  <input
                    id="darkLogoBg"
                    type="checkbox"
                    disabled={!canEdit}
                    checked={Boolean(payload.darkLogoBg)}
                    onChange={(e) =>
                      updateField("darkLogoBg", e.target.checked)
                    }
                    className="h-4 w-4 rounded border-[#DCE1E8] text-[#244976] focus:ring-[#244976]"
                  />
                  <label
                    htmlFor="darkLogoBg"
                    className="text-xs font-medium text-[#0F2036]"
                  >
                    استخدام خلفية داكنة خلف الشعار إذا كان أبيض اللون
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Logo Upload & Live Card Preview (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Logo Uploader */}
          <div className="rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#0F2036] border-b border-[#DCE1E8] pb-2.5">
              الشعار الرسمي
            </h2>

            <div className="flex h-28 w-full items-center justify-center rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-3 overflow-hidden">
              {resolvedPreviewLogo.isValid ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resolvedPreviewLogo.src}
                  alt={previewPrimaryName}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-500">
                  لا يوجد شعار مرفق — سيظهر الاسم أو الاختصار بدلًا منه
                </span>
              )}
            </div>

            {canEdit && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading || !supported}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleLogoUpload(file);
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading || !supported}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#244976] bg-white hover:bg-[#EEF3F8] px-4 py-2 text-xs font-semibold text-[#244976] disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ImagePlus className="h-4 w-4" />
                  )}
                  <span>رفع شعار جديد</span>
                </button>

                {payload.logo && (
                  <button
                    type="button"
                    onClick={() => updateField("logo", "")}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#DCE1E8] bg-white hover:bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                  >
                    <X className="h-4 w-4" />
                    <span>إزالة الشعار</span>
                  </button>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                مسار الشعار أو الرابط (اختياري)
              </label>
              <input
                type="text"
                dir="ltr"
                disabled={!canEdit}
                value={payload.logo ?? ""}
                onChange={(e) => updateField("logo", e.target.value)}
                placeholder="/images/... or /api/partner-images/... or https://..."
                className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-xs font-mono text-[#0F2036] focus:border-[#244976] focus:outline-none focus:ring-2 focus:ring-[#244976]/20"
              />
              <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                الأنواع المسموح برفعها: JPEG وPNG وWebP فقط (بحد أقصى 5 ميجابايت).
                رفع ملفات SVG غير مفعّل حاليًا لأسباب أمنية.
              </p>
            </div>
          </div>

          {/* Live Card Preview */}
          <div className="rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#DCE1E8] pb-2.5">
              <h2 className="text-sm font-bold text-[#0F2036]">
                معاينة البطاقة بالموقع
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewLang("ar")}
                  className={`inline-flex min-h-[36px] items-center rounded border px-2.5 text-xs font-semibold ${
                    previewLang === "ar"
                      ? "border-[#244976] bg-[#244976] text-white"
                      : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036]"
                  }`}
                >
                  عربي
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLang("en")}
                  className={`inline-flex min-h-[36px] items-center rounded border px-2.5 text-xs font-semibold ${
                    previewLang === "en"
                      ? "border-[#244976] bg-[#244976] text-white"
                      : "border-[#DCE1E8] bg-[#F7F8FA] text-[#0F2036]"
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            <div
              dir={previewIsRtl ? "rtl" : "ltr"}
              className="border border-[#DCE1E8] bg-white p-5 space-y-3"
            >
              {payload.groupType === "manufacturer" && (
                <div>
                  <span className="inline-block border border-[#DCE1E8] bg-[#F7F8FA] px-2.5 py-0.5 text-xs font-semibold text-[#0F2036]">
                    {previewIsRtl
                      ? payload.statusBadgeAr || "شريك معتمد"
                      : payload.statusBadgeEn || "Authorized"}
                  </span>
                </div>
              )}

              {payload.groupType === "client" &&
                (payload.badgeAr || payload.badgeEn) && (
                  <div>
                    <span className="text-xs font-semibold text-[#244976]">
                      {previewIsRtl ? payload.badgeAr : payload.badgeEn}
                    </span>
                  </div>
                )}

              <div className="flex h-20 w-full items-center justify-center bg-white px-3 py-2 border border-[#DCE1E8]/60">
                {resolvedPreviewLogo.isValid ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolvedPreviewLogo.src}
                    alt={previewPrimaryName}
                    className="max-h-14 max-w-[85%] object-contain"
                  />
                ) : (
                  <span className="font-mono text-sm font-semibold text-[#244976]">
                    {payload.groupType !== "manufacturer" &&
                    payload.groupType !== "client" &&
                    payload.monogram
                      ? payload.monogram
                      : previewPrimaryName}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0F2036]">
                  {previewPrimaryName}
                </h3>
                {previewSecondaryName &&
                  previewSecondaryName.toLowerCase() !==
                    previewPrimaryName.toLowerCase() && (
                    <p
                      dir={previewIsRtl ? "ltr" : "rtl"}
                      className={`mt-0.5 text-xs text-[#526071] ${
                        previewIsRtl ? "text-right" : "text-left"
                      }`}
                    >
                      {previewSecondaryName}
                    </p>
                  )}
              </div>

              <div className="border-t border-[#DCE1E8]/80 pt-2.5 space-y-1">
                {payload.groupType === "manufacturer" ? (
                  <>
                    <p className="text-xs font-medium text-[#244976]">
                      {previewIsRtl ? payload.roleAr : payload.roleEn}
                    </p>
                    <p className="text-xs text-[#465466] leading-relaxed">
                      {previewIsRtl ? payload.summaryAr : payload.summaryEn}
                    </p>
                  </>
                ) : payload.groupType === "client" ? (
                  <p className="text-xs text-[#465466]">
                    {previewIsRtl ? payload.categoryAr : payload.categoryEn}
                  </p>
                ) : (
                  <>
                    <p className="text-xs font-medium text-[#244976]">
                      {previewIsRtl ? payload.categoryAr : payload.categoryEn}
                    </p>
                    <p className="text-xs text-[#465466] leading-relaxed">
                      {previewIsRtl
                        ? payload.relationshipAr
                        : payload.relationshipEn}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Unsaved changes leave confirmation */}
      {leaveConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-[#0F2036]">
              تعديلات غير محفوظة
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              لديك تعديلات لم تُحفظ بعد. هل تريد المغادرة وتجاهل التغييرات؟
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setLeaveConfirmOpen(false)}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#DCE1E8] bg-white px-4 py-2 text-xs font-semibold text-[#0F2036]"
              >
                البقاء في الصفحة
              </button>
              <Link
                href="/admin/content/partners"
                className="inline-flex min-h-[44px] items-center rounded-md bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-semibold text-white"
              >
                تجاهل والعودة
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Restore original confirmation */}
      {restoreConfirmOpen && initialItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-[#0F2036]">
              استعادة النسخة الأصلية
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              سيتم حذف النسخة المعدّلة واستعادة بيانات السجل الأصلية من الكود.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRestoreConfirmOpen(false)}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#DCE1E8] bg-white px-4 py-2 text-xs font-semibold text-[#0F2036]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => handleVisibilityAction("restore")}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#244976] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {actionBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>تأكيد الاستعادة</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent delete confirmation (custom only) */}
      {deleteConfirmOpen && initialItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-red-200 bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h3 className="text-base font-bold">تأكيد الحذف النهائي</h3>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              اكتب المعرّف التالي لإتمام الحذف النهائي:
            </p>
            <div
              dir="ltr"
              className="rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 font-mono text-xs font-bold text-[#0F2036] text-center select-all"
            >
              {initialItem.id}
            </div>
            <input
              type="text"
              dir="ltr"
              value={deleteTypedId}
              onChange={(e) => setDeleteTypedId(e.target.value)}
              placeholder={initialItem.id}
              className="min-h-[44px] w-full rounded-md border border-[#DCE1E8] bg-white px-3 text-sm font-mono text-[#0F2036] focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#DCE1E8] bg-white px-4 py-2 text-xs font-semibold text-[#0F2036]"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={
                  actionBusy ||
                  deleteTypedId.trim().toLowerCase() !==
                    initialItem.id.toLowerCase()
                }
                onClick={handlePermanentDelete}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-red-700 hover:bg-red-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {actionBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>حذف نهائي</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
