"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Building2,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  ApplicationCategory,
  CityKey,
  ProjectImageAsset,
  ProjectRecord,
  ProjectSectorCategory,
  WorkScopeCategory,
} from "@/data/projects";
import {
  APPLICATION_LABELS,
  CITY_LABELS,
  SECTOR_CATEGORY_LABELS,
  WORK_SCOPE_LABELS,
} from "@/lib/validations/project-labels";
import {
  formatNonJsonHttpError,
  parseSafeApiResponse,
} from "@/lib/http/safe-response";
import { ARTICLE_IMAGE_MAX_BYTES } from "@/lib/validations/file-magic";
import {
  APPLICATION_KEYS,
  CITY_KEYS,
  SECTOR_KEYS,
  WORK_SCOPE_KEYS,
  generateProjectSlug,
  resolveProjectImageSrc,
  type AdminProjectOriginStatus,
} from "@/lib/validations/projects-cms";

const MIGRATION_REQUIRED_MESSAGE = "هذه الميزة تحتاج تحديث قاعدة البيانات";

interface ProjectFormValues {
  code: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  cityKey: CityKey;
  locationAr: string;
  locationEn: string;
  sectorCategory: ProjectSectorCategory;
  workScopes: WorkScopeCategory[];
  divisions: ("park-pumps" | "park-contracting")[];
  applicationCategories: ApplicationCategory[];
  applicationsArText: string;
  applicationsEnText: string;
  productsText: string;
  clientAr: string;
  clientEn: string;
  consultantAr: string;
  consultantEn: string;
  scopeAr: string;
  scopeEn: string;
  executionPeriod: string;
  completionState: "completed" | "neutral";
  featured: boolean;
  isGovernment: boolean;
  images: ProjectImageAsset[];
}

function buildInitialValues(
  project: ProjectRecord | null,
  suggestedCode: string
): ProjectFormValues {
  if (!project) {
    return {
      code: suggestedCode,
      slug: "",
      nameAr: "",
      nameEn: "",
      cityKey: "jeddah",
      locationAr: CITY_LABELS.jeddah.ar,
      locationEn: CITY_LABELS.jeddah.en,
      sectorCategory: "infrastructure",
      workScopes: ["pumps"],
      divisions: ["park-pumps"],
      applicationCategories: ["pressure-boosting"],
      applicationsArText: APPLICATION_LABELS["pressure-boosting"].ar,
      applicationsEnText: APPLICATION_LABELS["pressure-boosting"].en,
      productsText: "",
      clientAr: "",
      clientEn: "",
      consultantAr: "",
      consultantEn: "",
      scopeAr: "",
      scopeEn: "",
      executionPeriod: "",
      completionState: "completed",
      featured: false,
      isGovernment: false,
      images: [],
    };
  }

  return {
    code: project.code,
    slug: project.slug,
    nameAr: project.nameAr,
    nameEn: project.nameEn,
    cityKey: project.cityKey,
    locationAr: project.locationAr,
    locationEn: project.locationEn,
    sectorCategory: project.sectorCategory,
    workScopes: [...project.workScopes],
    divisions: [...project.divisions],
    applicationCategories: [...project.applicationCategories],
    applicationsArText: project.applicationsAr.join("\n"),
    applicationsEnText: project.applicationsEn.join("\n"),
    productsText: project.products.join("\n"),
    clientAr: project.clientAr || "",
    clientEn: project.clientEn || "",
    consultantAr: project.consultantAr || "",
    consultantEn: project.consultantEn || "",
    scopeAr: project.scopeAr,
    scopeEn: project.scopeEn,
    executionPeriod: project.executionPeriod || "",
    completionState: project.completionState,
    featured: project.featured,
    isGovernment: project.isGovernment,
    images: project.images.map((img) => ({ ...img })),
  };
}

function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function ProjectEditorForm({
  mode,
  initialProject,
  originStatus,
  suggestedCode,
  supported,
  userRole,
}: {
  mode: "create" | "edit";
  initialProject: ProjectRecord | null;
  originStatus: AdminProjectOriginStatus;
  suggestedCode: string;
  supported: boolean;
  userRole: "super_admin" | "admin" | "viewer";
}) {
  const router = useRouter();
  const isViewer = userRole === "viewer";
  const isEdit = mode === "edit";

  const [values, setValues] = useState<ProjectFormValues>(() =>
    buildInitialValues(initialProject, suggestedCode)
  );
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(buildInitialValues(initialProject, suggestedCode))
  );
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEdit);
  const [activeLang, setActiveLang] = useState<"ar" | "en">("ar");
  const [previewLang, setPreviewLang] = useState<"ar" | "en">("ar");

  const [saving, setSaving] = useState(false);
  const [patching, setPatching] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState("");

  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(values) !== savedSnapshot,
    [values, savedSnapshot]
  );

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    if (!leaveConfirmOpen && !deleteModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLeaveConfirmOpen(false);
        setDeleteModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leaveConfirmOpen, deleteModalOpen]);

  function updateField<K extends keyof ProjectFormValues>(
    field: K,
    nextVal: ProjectFormValues[K]
  ) {
    setValues((prev) => {
      const next = { ...prev, [field]: nextVal };
      if (!isEdit && !slugManuallyEdited && (field === "nameEn" || field === "nameAr" || field === "code")) {
        const nameEn = field === "nameEn" ? String(nextVal) : next.nameEn;
        const nameAr = field === "nameAr" ? String(nextVal) : next.nameAr;
        const code = field === "code" ? String(nextVal) : next.code;
        if (nameEn.trim() || nameAr.trim()) {
          next.slug = generateProjectSlug(nameEn, nameAr, code);
        }
      }
      return next;
    });
  }

  function toggleWorkScope(scope: WorkScopeCategory) {
    if (isViewer) return;
    setValues((prev) => {
      const exists = prev.workScopes.includes(scope);
      const nextScopes = exists
        ? prev.workScopes.filter((s) => s !== scope)
        : [...prev.workScopes, scope];
      return { ...prev, workScopes: nextScopes };
    });
  }

  function toggleApplicationCat(cat: ApplicationCategory) {
    if (isViewer) return;
    setValues((prev) => {
      const exists = prev.applicationCategories.includes(cat);
      const nextCats = exists
        ? prev.applicationCategories.filter((c) => c !== cat)
        : [...prev.applicationCategories, cat];
      return { ...prev, applicationCategories: nextCats };
    });
  }

  function toggleDivision(div: "park-pumps" | "park-contracting") {
    if (isViewer) return;
    setValues((prev) => {
      const exists = prev.divisions.includes(div);
      const nextDivs = exists
        ? prev.divisions.filter((d) => d !== div)
        : [...prev.divisions, div];
      return { ...prev, divisions: nextDivs };
    });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || isViewer || !supported) return;

    if (file.size === 0) {
      setFeedback({ type: "error", message: "ملف الصورة المحدد فارغ." });
      return;
    }
    if (file.size > ARTICLE_IMAGE_MAX_BYTES) {
      setFeedback({
        type: "error",
        message: "حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميجابايت).",
      });
      return;
    }

    setUploadingImg(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/projects/upload-image", {
        method: "POST",
        body: fd,
      });
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
        url?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success || !parsed.data.url) {
        setFeedback({
          type: "error",
          message:
            parsed.data?.message ||
            formatNonJsonHttpError(parsed.status, "ar"),
        });
        return;
      }

      const newAsset: ProjectImageAsset = {
        src: parsed.data.url,
        width: 1200,
        height: 800,
        altAr: values.nameAr || "صورة المشروع",
        altEn: values.nameEn || "Project photo",
      };
      setValues((prev) => ({ ...prev, images: [...prev.images, newAsset] }));
      setFeedback({
        type: "success",
        message: "تم رفع الصورة وإضافتها إلى معرض المشروع. اضغط حفظ لتثبيت التغيير.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء رفع الصورة.",
      });
    } finally {
      setUploadingImg(false);
    }
  }

  function moveImage(idx: number, direction: -1 | 1) {
    const target = idx + direction;
    if (target < 0 || target >= values.images.length) return;
    setValues((prev) => {
      const copy = [...prev.images];
      const temp = copy[idx];
      copy[idx] = copy[target];
      copy[target] = temp;
      return { ...prev, images: copy };
    });
  }

  function updateImageAlt(idx: number, field: "altAr" | "altEn", val: string) {
    setValues((prev) => ({
      ...prev,
      images: prev.images.map((img, i) =>
        i === idx ? { ...img, [field]: val } : img
      ),
    }));
  }

  function removeImage(idx: number) {
    setValues((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isViewer || saving || !supported) return;

    setSaving(true);
    setFeedback(null);

    const payload = {
      code: values.code.trim().toUpperCase(),
      slug:
        values.slug.trim() ||
        generateProjectSlug(values.nameEn, values.nameAr, values.code),
      nameAr: values.nameAr,
      nameEn: values.nameEn,
      cityKey: values.cityKey,
      locationAr: values.locationAr,
      locationEn: values.locationEn,
      sectorCategory: values.sectorCategory,
      workScopes: values.workScopes,
      divisions: values.divisions,
      applicationCategories: values.applicationCategories,
      applicationsAr: splitLines(values.applicationsArText),
      applicationsEn: splitLines(values.applicationsEnText),
      products: splitLines(values.productsText),
      clientAr: values.clientAr,
      clientEn: values.clientEn,
      consultantAr: values.consultantAr,
      consultantEn: values.consultantEn,
      scopeAr: values.scopeAr,
      scopeEn: values.scopeEn,
      executionPeriod: values.executionPeriod,
      completionState: values.completionState,
      featured: values.featured,
      isGovernment: values.isGovernment,
      images: values.images,
    };

    try {
      const endpoint = isEdit
        ? `/api/admin/projects/${encodeURIComponent(values.code)}`
        : "/api/admin/projects";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
        project?: ProjectRecord;
      }>(res);

      if (!parsed.ok || !parsed.data?.success || !parsed.data.project) {
        setFeedback({
          type: "error",
          message:
            parsed.data?.message ||
            formatNonJsonHttpError(parsed.status, "ar"),
        });
        return;
      }

      const nextVals = buildInitialValues(parsed.data.project, values.code);
      setValues(nextVals);
      setSavedSnapshot(JSON.stringify(nextVals));
      setFeedback({
        type: "success",
        message: parsed.data.message || "تم حفظ المشروع بنجاح.",
      });

      if (!isEdit) {
        router.replace(
          `/admin/content/projects/${encodeURIComponent(parsed.data.project.code)}`
        );
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء حفظ المشروع.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handlePatch(action: "hide" | "show" | "restore") {
    if (!isEdit || isViewer || patching || !supported) return;
    setPatching(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(values.code)}`,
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
        message: parsed.data.message || "تم تنفيذ الإجراء بنجاح.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم.",
      });
    } finally {
      setPatching(false);
    }
  }

  async function handleDeleteCustom() {
    if (!isEdit || originStatus !== "custom" || isViewer || patching || !supported) {
      return;
    }
    setPatching(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(values.code)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmCode: confirmDeleteCode.trim() }),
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

      router.push("/admin/content/projects");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        message: "تعذر الاتصال بالخادم أثناء الحذف.",
      });
    } finally {
      setPatching(false);
    }
  }

  function handleBackClick() {
    if (isDirty) {
      setLeaveConfirmOpen(true);
      return;
    }
    router.push("/admin/content/projects");
  }

  const primaryPreviewImg = resolveProjectImageSrc(values.images[0]?.src);

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {!supported && (
        <div
          role="status"
          className="flex items-start sm:items-center gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-950 shadow-xs"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>{MIGRATION_REQUIRED_MESSAGE}:</strong> لا يمكن حفظ التعديلات
            أو رفع الصور قبل تشغيل `admin_phase_c3.sql`.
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
            onClick={handleBackClick}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] px-3.5 py-2 text-xs font-semibold text-[#0F2036] cursor-pointer"
          >
            <ArrowRight className="h-4 w-4 text-[#244976]" />
            <span>قائمة المشاريع</span>
          </button>

          <span className="font-mono text-xs font-bold text-[#0F2036] px-2.5 py-1 rounded bg-[#F7F8FA] border border-[#DCE1E8]" dir="ltr">
            {values.code}
          </span>

          {isEdit && (
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                originStatus === "custom"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : originStatus === "override"
                    ? "bg-blue-50 text-[#244976] border-blue-200"
                    : originStatus === "hidden"
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {originStatus === "custom"
                ? "مشروع مضاف"
                : originStatus === "override"
                  ? "معدّل عن الأصل"
                  : originStatus === "hidden"
                    ? "مخفي حاليًا"
                    : "أصلي من الملف"}
            </span>
          )}

          {isDirty && (
            <span className="text-xs font-semibold text-amber-700">
              • تعديلات غير محفوظة
            </span>
          )}
        </div>

        {!isViewer && supported && (
          <div className="flex flex-wrap items-center gap-2">
            {isEdit && originStatus === "override" && (
              <button
                type="button"
                disabled={patching || saving}
                onClick={() => handlePatch("restore")}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-blue-200 bg-blue-50/70 hover:bg-blue-100 px-3.5 py-2 text-xs font-semibold text-[#244976] disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>استعادة الأصل</span>
              </button>
            )}

            {isEdit &&
              (originStatus === "original" || originStatus === "override") && (
                <button
                  type="button"
                  disabled={patching || saving}
                  onClick={() => handlePatch("hide")}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-amber-200 bg-amber-50/80 hover:bg-amber-100 px-3.5 py-2 text-xs font-semibold text-amber-900 disabled:opacity-50 cursor-pointer"
                >
                  <EyeOff className="h-4 w-4" />
                  <span>إخفاء من الموقع</span>
                </button>
              )}

            {isEdit && originStatus === "hidden" && (
              <button
                type="button"
                disabled={patching || saving}
                onClick={() => handlePatch("show")}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-semibold text-emerald-800 disabled:opacity-50 cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>إظهار بالموقع</span>
              </button>
            )}

            {isEdit && originStatus === "custom" && (
              <button
                type="button"
                disabled={patching || saving}
                onClick={() => {
                  setDeleteModalOpen(true);
                  setConfirmDeleteCode("");
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-red-200 bg-red-50/70 hover:bg-red-100 px-3.5 py-2 text-xs font-semibold text-red-700 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>حذف نهائي</span>
              </button>
            )}

            <button
              type="submit"
              disabled={saving || patching}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#244976] hover:bg-[#1B385C] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{isEdit ? "حفظ التعديلات" : "حفظ المشروع الجديد"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Layout: Form + Card Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Core Identifiers & Fixed Selectors */}
          <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs space-y-5">
            <h2 className="text-sm font-bold text-[#0F2036] border-b border-[#DCE1E8] pb-3">
              المعرفات والتصنيفات الأساسية
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prj-code"
                  className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                >
                  كود المشروع (PRJ-NN) *
                </label>
                <input
                  id="prj-code"
                  type="text"
                  dir="ltr"
                  disabled={isEdit || isViewer}
                  value={values.code}
                  onChange={(e) =>
                    updateField("code", e.target.value.toUpperCase())
                  }
                  className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-mono text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="prj-slug"
                    className="text-xs font-semibold text-[#0F2036]"
                  >
                    الرابط المختصر (Slug){isEdit ? " — ثابت" : " *"}
                  </label>
                  {!isEdit && !isViewer && (
                    <button
                      type="button"
                      onClick={() => {
                        setSlugManuallyEdited(false);
                        setValues((p) => ({
                          ...p,
                          slug: generateProjectSlug(p.nameEn, p.nameAr, p.code),
                        }));
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#244976] hover:underline cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>توليد تلقائي</span>
                    </button>
                  )}
                </div>
                <input
                  id="prj-slug"
                  type="text"
                  dir="ltr"
                  disabled={isEdit || isViewer}
                  value={values.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setValues((p) => ({
                      ...p,
                      slug: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]/g, ""),
                    }));
                  }}
                  placeholder="e.g. jeddah-water-station"
                  className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-mono text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label
                  htmlFor="prj-city"
                  className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                >
                  المدينة (قائمة معتمدة) *
                </label>
                <select
                  id="prj-city"
                  disabled={isViewer}
                  value={values.cityKey}
                  onChange={(e) => {
                    const ck = e.target.value as CityKey;
                    setValues((prev) => ({
                      ...prev,
                      cityKey: ck,
                      ...(!isEdit && !prev.locationAr
                        ? { locationAr: CITY_LABELS[ck].ar }
                        : {}),
                      ...(!isEdit && !prev.locationEn
                        ? { locationEn: CITY_LABELS[ck].en }
                        : {}),
                    }));
                  }}
                  className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                >
                  {CITY_KEYS.map((ck) => (
                    <option key={ck} value={ck}>
                      {CITY_LABELS[ck].ar} — {CITY_LABELS[ck].en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prj-sector"
                  className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                >
                  تصنيف القطاع (قائمة معتمدة) *
                </label>
                <select
                  id="prj-sector"
                  disabled={isViewer}
                  value={values.sectorCategory}
                  onChange={(e) =>
                    updateField(
                      "sectorCategory",
                      e.target.value as ProjectSectorCategory
                    )
                  }
                  className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                >
                  {SECTOR_KEYS.map((sk) => (
                    <option key={sk} value={sk}>
                      {SECTOR_CATEGORY_LABELS[sk].ar} —{" "}
                      {SECTOR_CATEGORY_LABELS[sk].en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prj-completion"
                  className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                >
                  حالة الإنجاز
                </label>
                <select
                  id="prj-completion"
                  disabled={isViewer}
                  value={values.completionState}
                  onChange={(e) =>
                    updateField(
                      "completionState",
                      e.target.value as "completed" | "neutral"
                    )
                  }
                  className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                >
                  <option value="completed">مكتمل ومنفذ (Completed)</option>
                  <option value="neutral">موثق في السجل (Documented)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="prj-period"
                  className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                >
                  سنة / فترة التنفيذ (اختياري)
                </label>
                <input
                  id="prj-period"
                  type="text"
                  disabled={isViewer}
                  value={values.executionPeriod}
                  onChange={(e) =>
                    updateField("executionPeriod", e.target.value)
                  }
                  placeholder="مثال: 2024 – 2025"
                  className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Divisions, Featured, Gov toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#DCE1E8]">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#0F2036]">
                  الشركات المنفّذة *
                </p>
                <div className="flex flex-wrap gap-3">
                  {(
                    [
                      { id: "park-pumps", label: "شركة بارك للمضخات" },
                      { id: "park-contracting", label: "شركة بارك للمقاولات" },
                    ] as const
                  ).map((div) => (
                    <label
                      key={div.id}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#0F2036] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        disabled={isViewer}
                        checked={values.divisions.includes(div.id)}
                        onChange={() => toggleDivision(div.id)}
                        className="h-4 w-4 accent-[#244976]"
                      />
                      <span>{div.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#0F2036]">
                  خصائص الظهور والتصنيف
                </p>
                <div className="flex flex-wrap gap-3">
                  <label className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#0F2036] cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={isViewer}
                      checked={values.featured}
                      onChange={(e) =>
                        updateField("featured", e.target.checked)
                      }
                      className="h-4 w-4 accent-[#244976]"
                    />
                    <Star className="h-3.5 w-3.5 text-amber-500" />
                    <span>مشروع مميز (Featured)</span>
                  </label>

                  <label className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#0F2036] cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={isViewer}
                      checked={values.isGovernment}
                      onChange={(e) =>
                        updateField("isGovernment", e.target.checked)
                      }
                      className="h-4 w-4 accent-[#244976]"
                    />
                    <span>جهة حكومية</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Work Scopes Multi-select */}
            <div className="space-y-2 pt-2 border-t border-[#DCE1E8]">
              <p className="text-xs font-semibold text-[#0F2036]">
                نطاقات العمل المعتمدة (اختر واحدًا أو أكثر) *
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {WORK_SCOPE_KEYS.map((wk) => (
                  <label
                    key={wk}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      disabled={isViewer}
                      checked={values.workScopes.includes(wk)}
                      onChange={() => toggleWorkScope(wk)}
                      className="h-4 w-4 accent-[#244976]"
                    />
                    <span>{WORK_SCOPE_LABELS[wk].ar}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Application Categories Multi-select */}
            <div className="space-y-2 pt-2 border-t border-[#DCE1E8]">
              <p className="text-xs font-semibold text-[#0F2036]">
                فئات التطبيق الهندسي (اختر واحدة أو أكثر) *
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {APPLICATION_KEYS.map((ak) => (
                  <label
                    key={ak}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      disabled={isViewer}
                      checked={values.applicationCategories.includes(ak)}
                      onChange={() => toggleApplicationCat(ak)}
                      className="h-4 w-4 accent-[#244976]"
                    />
                    <span>{APPLICATION_LABELS[ak].ar}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Systems / Products */}
            <div className="pt-2 border-t border-[#DCE1E8]">
              <label
                htmlFor="prj-products"
                className="block text-xs font-semibold text-[#0F2036] mb-1.5"
              >
                الأنظمة والمضخات والمعدات (كل عنصر في سطر منفصل)
              </label>
              <textarea
                id="prj-products"
                rows={3}
                dir="ltr"
                disabled={isViewer}
                value={values.productsText}
                onChange={(e) => updateField("productsText", e.target.value)}
                placeholder={"Hydro Booster\nCR Multistage\nUL/FM Fire Pump Set"}
                className="w-full rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-3 text-xs font-mono text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Bilingual Content Tabs */}
          <div className="bg-white rounded-md border border-[#DCE1E8] shadow-xs overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[#DCE1E8] bg-[#F7F8FA] px-4 py-3">
              <button
                type="button"
                onClick={() => setActiveLang("ar")}
                className={`inline-flex min-h-[44px] items-center px-4 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                  activeLang === "ar"
                    ? "bg-[#244976] text-white border-[#244976]"
                    : "bg-white text-[#0F2036] border-[#DCE1E8]"
                }`}
              >
                البيانات العربية
              </button>
              <button
                type="button"
                onClick={() => setActiveLang("en")}
                className={`inline-flex min-h-[44px] items-center px-4 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                  activeLang === "en"
                    ? "bg-[#244976] text-white border-[#244976]"
                    : "bg-white text-[#0F2036] border-[#DCE1E8]"
                }`}
              >
                English Details
              </button>
            </div>

            <div
              dir={activeLang === "ar" ? "rtl" : "ltr"}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                  {activeLang === "ar"
                    ? "اسم المشروع بالعربية *"
                    : "Project Name (English) *"}
                </label>
                <input
                  type="text"
                  required
                  disabled={isViewer}
                  value={activeLang === "ar" ? values.nameAr : values.nameEn}
                  onChange={(e) =>
                    updateField(
                      activeLang === "ar" ? "nameAr" : "nameEn",
                      e.target.value
                    )
                  }
                  className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                    {activeLang === "ar"
                      ? "الموقع النصي بالعربية *"
                      : "Location Label (English) *"}
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isViewer}
                    value={
                      activeLang === "ar"
                        ? values.locationAr
                        : values.locationEn
                    }
                    onChange={(e) =>
                      updateField(
                        activeLang === "ar" ? "locationAr" : "locationEn",
                        e.target.value
                      )
                    }
                    className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                    {activeLang === "ar"
                      ? "الجهة المالكة / العميل (اختياري)"
                      : "Client / Authority (Optional)"}
                  </label>
                  <input
                    type="text"
                    disabled={isViewer}
                    value={
                      activeLang === "ar" ? values.clientAr : values.clientEn
                    }
                    onChange={(e) =>
                      updateField(
                        activeLang === "ar" ? "clientAr" : "clientEn",
                        e.target.value
                      )
                    }
                    className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                  {activeLang === "ar"
                    ? "الاستشاري المشرف (اختياري)"
                    : "Engineering Consultant (Optional)"}
                </label>
                <input
                  type="text"
                  disabled={isViewer}
                  value={
                    activeLang === "ar"
                      ? values.consultantAr
                      : values.consultantEn
                  }
                  onChange={(e) =>
                    updateField(
                      activeLang === "ar" ? "consultantAr" : "consultantEn",
                      e.target.value
                    )
                  }
                  className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                  {activeLang === "ar"
                    ? "نطاق العمل والوصف الهندسي بالعربية *"
                    : "Scope of Work & Engineering Details (English) *"}
                </label>
                <textarea
                  rows={5}
                  required
                  disabled={isViewer}
                  value={activeLang === "ar" ? values.scopeAr : values.scopeEn}
                  onChange={(e) =>
                    updateField(
                      activeLang === "ar" ? "scopeAr" : "scopeEn",
                      e.target.value
                    )
                  }
                  className="w-full rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-3 text-xs leading-relaxed text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F2036] mb-1.5">
                  {activeLang === "ar"
                    ? "التطبيقات الهندسية (كل تطبيق في سطر)"
                    : "Applications Labels (one per line)"}
                </label>
                <textarea
                  rows={3}
                  disabled={isViewer}
                  value={
                    activeLang === "ar"
                      ? values.applicationsArText
                      : values.applicationsEnText
                  }
                  onChange={(e) =>
                    updateField(
                      activeLang === "ar"
                        ? "applicationsArText"
                        : "applicationsEnText",
                      e.target.value
                    )
                  }
                  className="w-full rounded-md border border-[#DCE1E8] bg-[#F7F8FA] p-3 text-xs text-[#0F2036] focus:border-[#244976] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Images Manager */}
          <div className="bg-white rounded-md border border-[#DCE1E8] p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1E8] pb-3">
              <div>
                <h2 className="text-sm font-bold text-[#0F2036]">
                  صور المشروع الميدانية ({values.images.length})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  الصورة الأولى تُعتمد كصورة الغلاف الرئيسية في البطاقة وصفحة
                  المشاريع. (JPEG / PNG / WebP حتى 5MB)
                </p>
              </div>

              {!isViewer && supported && (
                <>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <button
                    type="button"
                    disabled={uploadingImg}
                    onClick={() => imageInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#244976] bg-white hover:bg-[#EEF3F8] px-4 py-2 text-xs font-semibold text-[#244976] disabled:opacity-50 cursor-pointer"
                  >
                    {uploadingImg ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>رفع صورة مشروع</span>
                  </button>
                </>
              )}
            </div>

            {values.images.length === 0 ? (
              <div className="rounded-md border border-dashed border-[#DCE1E8] bg-[#F7F8FA] p-6 text-center text-xs text-slate-600">
                لا توجد صور مرتبطة بهذا المشروع حاليًا. سيظهر المشروع ضمن سجل
                الأرشيف النصي أو يمكنك رفع صور جديدة من الزر أعلاه.
              </div>
            ) : (
              <div className="space-y-4">
                {values.images.map((img, idx) => {
                  const resolved = resolveProjectImageSrc(img.src);
                  return (
                    <div
                      key={`${img.src}-${idx}`}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-4 rounded-md border border-[#DCE1E8] bg-[#F7F8FA]/70 p-3.5 items-center"
                    >
                      <div className="sm:col-span-4 relative aspect-video overflow-hidden rounded border border-[#DCE1E8] bg-white">
                        {resolved ? (
                          <Image
                            src={resolved.src}
                            alt={img.altAr || values.nameAr || "Project"}
                            fill
                            sizes="280px"
                            className="object-cover"
                            {...(resolved.unoptimized
                              ? { unoptimized: true }
                              : {})}
                          />
                        ) : null}
                        {idx === 0 && (
                          <span className="absolute top-2 start-2 bg-[#244976] px-2 py-0.5 text-xs font-semibold text-white">
                            غلاف رئيسي
                          </span>
                        )}
                      </div>

                      <div className="sm:col-span-6 space-y-2">
                        <input
                          type="text"
                          disabled={isViewer}
                          value={img.altAr}
                          onChange={(e) =>
                            updateImageAlt(idx, "altAr", e.target.value)
                          }
                          placeholder="وصف الصورة بالعربية (Alt)"
                          className="w-full min-h-[40px] rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-xs text-[#0F2036]"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          disabled={isViewer}
                          value={img.altEn}
                          onChange={(e) =>
                            updateImageAlt(idx, "altEn", e.target.value)
                          }
                          placeholder="Image Alt Text (English)"
                          className="w-full min-h-[40px] rounded border border-[#DCE1E8] bg-white px-3 py-1.5 text-xs text-[#0F2036]"
                        />
                        <p
                          dir="ltr"
                          className="truncate text-xs font-mono text-slate-500"
                        >
                          {img.src}
                        </p>
                      </div>

                      {!isViewer && (
                        <div className="sm:col-span-2 flex sm:flex-col items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            aria-label="تقديم الصورة"
                            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded border border-[#DCE1E8] bg-white hover:border-[#244976] text-[#0F2036] disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === values.images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            aria-label="تأخير الصورة"
                            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded border border-[#DCE1E8] bg-white hover:border-[#244976] text-[#0F2036] disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            aria-label="إزالة الصورة"
                            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Live Card Preview Sidebar */}
        <aside className="xl:col-span-4 space-y-4 xl:sticky xl:top-6">
          <div className="bg-white rounded-md border border-[#DCE1E8] p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#0F2036]">
                معاينة سريعة للبطاقة بالموقع
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewLang("ar")}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                    previewLang === "ar"
                      ? "bg-[#244976] text-white"
                      : "bg-[#F7F8FA] text-[#0F2036] border border-[#DCE1E8]"
                  }`}
                >
                  عربي
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLang("en")}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                    previewLang === "en"
                      ? "bg-[#244976] text-white"
                      : "bg-[#F7F8FA] text-[#0F2036] border border-[#DCE1E8]"
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            <div
              dir={previewLang === "ar" ? "rtl" : "ltr"}
              className="overflow-hidden border border-[#DCE1E8] bg-white"
            >
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#EFF2F5]">
                {primaryPreviewImg ? (
                  <Image
                    src={primaryPreviewImg.src}
                    alt={
                      previewLang === "ar"
                        ? values.nameAr || "صورة"
                        : values.nameEn || "Photo"
                    }
                    fill
                    sizes="360px"
                    className="object-cover"
                    {...(primaryPreviewImg.unoptimized
                      ? { unoptimized: true }
                      : {})}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#244976]/40">
                    <Building2 className="h-10 w-10" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0F2036]/75 to-transparent" />
                <div className="absolute top-3 flex items-center gap-2 start-3">
                  <span className="border border-white/25 bg-[#0F2036]/85 px-2.5 py-0.5 font-mono-tech text-xs font-semibold text-white">
                    {values.code}
                  </span>
                  {values.images.length > 1 && (
                    <span className="inline-flex items-center gap-1 border border-white/25 bg-[#0F2036]/85 px-2 py-0.5 font-mono-tech text-xs text-white">
                      <Camera className="h-3 w-3" />
                      {values.images.length}
                    </span>
                  )}
                </div>
                <div className="absolute bottom-2.5 inset-x-3">
                  <p className="font-mono-tech text-xs font-semibold text-white truncate">
                    {previewLang === "ar"
                      ? SECTOR_CATEGORY_LABELS[values.sectorCategory].ar
                      : SECTOR_CATEGORY_LABELS[values.sectorCategory].en}
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-2.5">
                <h3 className="text-base font-semibold text-[#0F2036] leading-snug">
                  {(previewLang === "ar" ? values.nameAr : values.nameEn) ||
                    (previewLang === "ar"
                      ? "اسم المشروع يظهر هنا"
                      : "Project title preview")}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-[#465466]">
                  <MapPin className="h-3.5 w-3.5 text-[#244976] shrink-0" />
                  <span>
                    {previewLang === "ar"
                      ? values.locationAr || CITY_LABELS[values.cityKey].ar
                      : values.locationEn || CITY_LABELS[values.cityKey].en}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#465466] line-clamp-3">
                  {(previewLang === "ar" ? values.scopeAr : values.scopeEn) ||
                    (previewLang === "ar"
                      ? "وصف نطاق العمل يظهر هنا..."
                      : "Engineering scope description...")}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Unsaved-Changes Confirmation Modal */}
      {leaveConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تعديلات غير محفوظة"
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
              إذا عدت إلى القائمة الآن فستفقد التعديلات التي أجريتها على المشروع
              منذ آخر حفظ. هل تريد المغادرة بدون حفظ؟
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLeaveConfirmOpen(false)}
                className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white text-xs font-semibold text-[#0F2036] hover:bg-[#F7F8FA] cursor-pointer"
              >
                البقاء في النموذج
              </button>
              <button
                type="button"
                onClick={() => router.push("/admin/content/projects")}
                className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-xs font-semibold text-white cursor-pointer"
              >
                مغادرة بدون حفظ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Delete Modal for Custom Projects */}
      {deleteModalOpen && originStatus === "custom" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="حذف مشروع مضاف"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-md border border-[#DCE1E8] bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-red-700">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-[#0F2036]">
                  تأكيد حذف المشروع نهائيًا
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">
              اكتب كود المشروع{" "}
              <strong className="font-mono text-red-700" dir="ltr">
                {values.code}
              </strong>{" "}
              لتأكيد الحذف النهائي:
            </p>
            <input
              type="text"
              dir="ltr"
              value={confirmDeleteCode}
              onChange={(e) => setConfirmDeleteCode(e.target.value)}
              placeholder={values.code}
              className="w-full min-h-[44px] rounded-md border border-[#DCE1E8] bg-[#F7F8FA] px-3 py-2 text-xs font-mono text-[#0F2036]"
            />
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white text-xs font-semibold text-[#0F2036] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={
                  patching ||
                  confirmDeleteCode.trim().toUpperCase() !==
                    values.code.toUpperCase()
                }
                onClick={handleDeleteCustom}
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {patching && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>تأكيد الحذف النهائي</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
