"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  PhoneCall,
  Plus,
  Save,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { parseSafeApiResponse } from "@/lib/http/safe-response";
import type { AdminSiteContentState } from "@/lib/supabase/site-content";
import {
  SOCIAL_PLATFORMS,
  SOCIAL_PLATFORM_MAP,
  type SiteContactContent,
  type SiteSocialLinkAdminRecord,
} from "@/lib/validations/site-content";
import type { SocialPlatformId } from "@/data/socialMedia";
import { formatGregorianDateAr } from "@/components/admin/admin-formatters";

const MIGRATION_MSG = "هذه الميزة تحتاج تحديث قاعدة البيانات";

interface SocialFormState {
  platform: SocialPlatformId;
  labelAr: string;
  labelEn: string;
  handle: string;
  url: string;
  isActive: boolean;
}

export function ContactContentManager({
  initialState,
  userRole,
}: {
  initialState: AdminSiteContentState;
  userRole: "super_admin" | "admin" | "viewer";
}) {
  const router = useRouter();
  const isViewer = userRole === "viewer";

  // Contact form state
  const [contactForm, setContactForm] = useState<SiteContactContent>(
    initialState.contact
  );
  const [savingContact, setSavingContact] = useState(false);
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);

  // Social links state
  const [socialBusy, setSocialBusy] = useState<string | null>(null);
  const [socialSuccess, setSocialSuccess] = useState<string | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);

  // Add/Edit modal state
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [socialForm, setSocialForm] = useState<SocialFormState>({
    platform: "instagram",
    labelAr: SOCIAL_PLATFORM_MAP.instagram.labelAr,
    labelEn: SOCIAL_PLATFORM_MAP.instagram.labelEn,
    handle: "",
    url: "",
    isActive: true,
  });

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] =
    useState<SiteSocialLinkAdminRecord | null>(null);

  useEffect(() => {
    setContactForm(initialState.contact);
  }, [initialState.contact]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || socialBusy) return;
      setModalMode(null);
      setDeleteTarget(null);
    }
    if (modalMode || deleteTarget) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [modalMode, deleteTarget, socialBusy]);

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (savingContact || isViewer || !initialState.contactSupported) return;

    setSavingContact(true);
    setContactSuccess(null);
    setContactError(null);

    try {
      const res = await fetch("/api/admin/content/contact", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setContactError(
          parsed.data?.message ||
            `تعذر حفظ بيانات التواصل (HTTP ${parsed.status})`
        );
        setSavingContact(false);
        return;
      }

      setContactSuccess(
        parsed.data.message || "تم حفظ بيانات التواصل وتحديث الموقع بنجاح."
      );
      setSavingContact(false);
      router.refresh();
    } catch {
      setContactError("تعذر الاتصال بالخادم أثناء حفظ بيانات التواصل.");
      setSavingContact(false);
    }
  }

  function openAddModal() {
    const first = SOCIAL_PLATFORMS[0];
    setEditingId(null);
    setSocialForm({
      platform: first.id,
      labelAr: first.labelAr,
      labelEn: first.labelEn,
      handle: "",
      url: "",
      isActive: true,
    });
    setSocialError(null);
    setSocialSuccess(null);
    setModalMode("add");
  }

  function openEditModal(item: SiteSocialLinkAdminRecord) {
    setEditingId(item.id);
    setSocialForm({
      platform: item.platform,
      labelAr: item.labelAr,
      labelEn: item.labelEn,
      handle: item.handle,
      url: item.url,
      isActive: item.isActive,
    });
    setSocialError(null);
    setSocialSuccess(null);
    setModalMode("edit");
  }

  function handlePlatformChange(nextPlatform: SocialPlatformId) {
    const meta = SOCIAL_PLATFORM_MAP[nextPlatform];
    setSocialForm((prev) => ({
      ...prev,
      platform: nextPlatform,
      labelAr: meta.labelAr,
      labelEn: meta.labelEn,
    }));
  }

  async function handleSocialModalSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (socialBusy || isViewer || !initialState.socialSupported) return;

    const actionKey = modalMode === "add" ? "add" : `edit:${editingId}`;
    setSocialBusy(actionKey);
    setSocialError(null);
    setSocialSuccess(null);

    try {
      const endpoint =
        modalMode === "add"
          ? "/api/admin/content/social"
          : `/api/admin/content/social/${editingId}`;
      const method = modalMode === "add" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(socialForm),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setSocialError(
          parsed.data?.message ||
            `تعذر حفظ رابط التواصل (HTTP ${parsed.status})`
        );
        setSocialBusy(null);
        return;
      }

      setModalMode(null);
      setSocialBusy(null);
      setSocialSuccess(parsed.data.message || "تم حفظ رابط التواصل بنجاح.");
      router.refresh();
    } catch {
      setSocialError("تعذر الاتصال بالخادم أثناء حفظ الرابط.");
      setSocialBusy(null);
    }
  }

  async function handleToggleActive(item: SiteSocialLinkAdminRecord) {
    if (
      socialBusy ||
      isViewer ||
      !initialState.socialSupported ||
      initialState.isUsingSocialFallback
    ) {
      return;
    }

    setSocialBusy(`toggle:${item.id}`);
    setSocialError(null);
    setSocialSuccess(null);

    try {
      const res = await fetch(`/api/admin/content/social/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setSocialError(
          parsed.data?.message || `تعذر تغيير حالة الظهور (HTTP ${parsed.status})`
        );
        setSocialBusy(null);
        return;
      }

      setSocialBusy(null);
      setSocialSuccess(parsed.data.message || "تم تحديث حالة الرابط.");
      router.refresh();
    } catch {
      setSocialError("تعذر الاتصال بالخادم أثناء تحديث الحالة.");
      setSocialBusy(null);
    }
  }

  async function handleMoveOrder(index: number, direction: -1 | 1) {
    if (
      socialBusy ||
      isViewer ||
      !initialState.socialSupported ||
      initialState.isUsingSocialFallback
    ) {
      return;
    }

    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= initialState.socialLinks.length) return;

    const reordered = [...initialState.socialLinks];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, moved);
    const orderedIds = reordered.map((x) => x.id);

    setSocialBusy(`move:${moved.id}`);
    setSocialError(null);
    setSocialSuccess(null);

    try {
      const res = await fetch("/api/admin/content/social/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds }),
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setSocialError(
          parsed.data?.message || `تعذر إعادة الترتيب (HTTP ${parsed.status})`
        );
        setSocialBusy(null);
        return;
      }

      setSocialBusy(null);
      setSocialSuccess(parsed.data.message || "تم تحديث ترتيب الروابط.");
      router.refresh();
    } catch {
      setSocialError("تعذر الاتصال بالخادم أثناء إعادة الترتيب.");
      setSocialBusy(null);
    }
  }

  async function handleDeleteConfirm() {
    if (
      !deleteTarget ||
      socialBusy ||
      isViewer ||
      !initialState.socialSupported ||
      initialState.isUsingSocialFallback
    ) {
      return;
    }

    setSocialBusy(`delete:${deleteTarget.id}`);
    setSocialError(null);
    setSocialSuccess(null);

    try {
      const res = await fetch(`/api/admin/content/social/${deleteTarget.id}`, {
        method: "DELETE",
      });

      const parsed = await parseSafeApiResponse<{
        success?: boolean;
        message?: string;
      }>(res);

      if (!parsed.ok || !parsed.data?.success) {
        setSocialError(
          parsed.data?.message || `تعذر حذف الرابط (HTTP ${parsed.status})`
        );
        setSocialBusy(null);
        setDeleteTarget(null);
        return;
      }

      setSocialBusy(null);
      setDeleteTarget(null);
      setSocialSuccess(parsed.data.message || "تم حذف الرابط بنجاح.");
      router.refresh();
    } catch {
      setSocialError("تعذر الاتصال بالخادم أثناء حذف الرابط.");
      setSocialBusy(null);
      setDeleteTarget(null);
    }
  }

  const needsMigration =
    !initialState.contactSupported || !initialState.socialSupported;
  const selectedPlatformMeta = SOCIAL_PLATFORM_MAP[socialForm.platform];

  return (
    <div className="space-y-6">
      {needsMigration && (
        <div
          role="status"
          className="flex items-start sm:items-center gap-3 rounded-md border border-amber-300 bg-amber-50/90 px-4 py-3.5 text-xs text-amber-950 shadow-xs"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>{MIGRATION_MSG}:</strong> تظهر الآن القيم الافتراضية من الكود
            حتى يتم تشغيل `db-migrations/admin_phase_c1.sql` و`admin_phase_c1_seed.sql`
            يدويًا على قاعدة البيانات.
          </span>
        </div>
      )}

      {isViewer && (
        <div className="rounded-md border border-[#DCE1E8] bg-white px-4 py-3 text-xs text-slate-700 flex items-center gap-2 shadow-xs">
          <AlertCircle className="h-4 w-4 text-slate-500 shrink-0" />
          <span>
            حسابك بصلاحية مشاهدة فقط (Viewer) ولا يملك إذن تعديل أو حذف محتوى
            الموقع.
          </span>
        </div>
      )}

      {/* Section 1: Contact Information Form */}
      <form
        onSubmit={handleContactSubmit}
        className="bg-white rounded-md border border-[#DCE1E8] p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DCE1E8]/80">
          <div>
            <h2 className="text-sm font-bold text-[#0F2036] flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-[#244976]" />
              <span>بيانات التواصل الرسمية</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              تُحدَّث تلقائيًا في الهيدر والفوتر وصفحة تواصل معنا وطلب الخدمة
              بالعربية والإنجليزية
            </p>
          </div>
          {initialState.updatedAt && (
            <span className="text-xs text-slate-500">
              آخر حفظ:{" "}
              {formatGregorianDateAr(initialState.updatedAt, {
                includeTime: true,
              })}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="unifiedPhone"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              الرقم الموحد *
            </label>
            <input
              id="unifiedPhone"
              type="text"
              dir="ltr"
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.unifiedPhone}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, unifiedPhone: e.target.value }))
              }
              className="w-full min-h-[44px] font-mono text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              رقم الهاتف الرئيسي *
            </label>
            <input
              id="phone"
              type="text"
              dir="ltr"
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.phone}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, phone: e.target.value }))
              }
              className="w-full min-h-[44px] font-mono text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div>
            <label
              htmlFor="fax"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              رقم الفاكس (اختياري)
            </label>
            <input
              id="fax"
              type="text"
              dir="ltr"
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.fax}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, fax: e.target.value }))
              }
              className="w-full min-h-[44px] font-mono text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              البريد الإلكتروني الرسمي *
            </label>
            <input
              id="email"
              type="email"
              dir="ltr"
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.email}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, email: e.target.value }))
              }
              className="w-full min-h-[44px] font-mono text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="website"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              رابط الموقع الرسمي (https:// فقط) *
            </label>
            <input
              id="website"
              type="url"
              dir="ltr"
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.website}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, website: e.target.value }))
              }
              className="w-full min-h-[44px] font-mono text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="addressAr"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              عنوان المقر الرئيسي (جدة — عربي) *
            </label>
            <textarea
              id="addressAr"
              rows={2}
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.addressAr}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, addressAr: e.target.value }))
              }
              className="w-full text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2.5 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div>
            <label
              htmlFor="addressEn"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              عنوان المقر الرئيسي (جدة — إنجليزي) *
            </label>
            <textarea
              id="addressEn"
              rows={2}
              dir="ltr"
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.addressEn}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, addressEn: e.target.value }))
              }
              className="w-full text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2.5 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div>
            <label
              htmlFor="riyadhAddressAr"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              عنوان فرع الرياض (عربي) *
            </label>
            <textarea
              id="riyadhAddressAr"
              rows={2}
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.riyadhAddressAr}
              onChange={(e) =>
                setContactForm((p) => ({
                  ...p,
                  riyadhAddressAr: e.target.value,
                }))
              }
              className="w-full text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2.5 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div>
            <label
              htmlFor="riyadhAddressEn"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              عنوان فرع الرياض (إنجليزي) *
            </label>
            <textarea
              id="riyadhAddressEn"
              rows={2}
              dir="ltr"
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.riyadhAddressEn}
              onChange={(e) =>
                setContactForm((p) => ({
                  ...p,
                  riyadhAddressEn: e.target.value,
                }))
              }
              className="w-full text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2.5 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div>
            <label
              htmlFor="workshopsAr"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              ورش الصيانة المركزية (عربي) *
            </label>
            <input
              id="workshopsAr"
              type="text"
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.workshopsAr}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, workshopsAr: e.target.value }))
              }
              className="w-full min-h-[44px] text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>

          <div>
            <label
              htmlFor="workshopsEn"
              className="block text-xs font-semibold text-[#0F2036] mb-1.5"
            >
              ورش الصيانة المركزية (إنجليزي) *
            </label>
            <input
              id="workshopsEn"
              type="text"
              dir="ltr"
              required
              disabled={isViewer || savingContact || !initialState.contactSupported}
              value={contactForm.workshopsEn}
              onChange={(e) =>
                setContactForm((p) => ({ ...p, workshopsEn: e.target.value }))
              }
              className="w-full min-h-[44px] text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976] disabled:bg-[#F7F8FA]"
            />
          </div>
        </div>

        {contactSuccess && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{contactSuccess}</span>
          </div>
        )}

        {contactError && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-900 text-xs">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{contactError}</span>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isViewer || savingContact || !initialState.contactSupported}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2.5 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B385C] transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs"
          >
            {savingContact ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>حفظ بيانات التواصل</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Section 2: Social Media Links Manager */}
      <section
        aria-label="روابط التواصل الاجتماعي"
        className="bg-white rounded-md border border-[#DCE1E8] p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DCE1E8]/80">
          <div>
            <h2 className="text-sm font-bold text-[#0F2036] flex items-center gap-2">
              <Share2 className="h-4 w-4 text-[#244976]" />
              <span>روابط منصات التواصل الاجتماعي</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              إضافة، تعديل، إخفاء، إعادة ترتيب، أو حذف روابط التواصل في الفوتر
              وصفحة التواصل
            </p>
          </div>

          {!isViewer && (
            <button
              type="button"
              onClick={openAddModal}
              disabled={!initialState.socialSupported || socialBusy !== null}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-[#244976] text-white hover:bg-[#1B385C] transition-colors duration-150 motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة رابط جديد</span>
            </button>
          )}
        </div>

        {initialState.socialSupported && initialState.isUsingSocialFallback && (
          <div className="rounded-md border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs text-sky-950">
            جدول روابط السوشيال فارغ حاليًا في قاعدة البيانات، ويعرض الموقع
            الروابط الافتراضية السبعة من الكود. قم بتشغيل ملف{" "}
            <span className="font-mono">db-migrations/admin_phase_c1_seed.sql</span>{" "}
            لإدراجها في القاعدة وتفعيل تعديلها أو ترتيبها، أو أضف رابطًا جديدًا.
          </div>
        )}

        {socialSuccess && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{socialSuccess}</span>
          </div>
        )}

        {socialError && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-900 text-xs">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{socialError}</span>
          </div>
        )}

        <div className="divide-y divide-[#DCE1E8] border border-[#DCE1E8] rounded-md overflow-hidden">
          {initialState.socialLinks.map((item, idx) => {
            const disableRowActions =
              isViewer ||
              !initialState.socialSupported ||
              initialState.isUsingSocialFallback ||
              socialBusy !== null;

            return (
              <div
                key={item.id}
                className="p-4 bg-white hover:bg-[#F7F8FA]/80 transition-colors flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#0F2036]">
                      {item.labelAr}
                    </span>
                    <span className="text-xs text-slate-500">
                      ({item.labelEn})
                    </span>
                    {item.handle && (
                      <span
                        className="text-xs font-mono text-[#244976] bg-[#EEF3F8] border border-[#DCE1E8] px-2 py-0.5 rounded"
                        dir="ltr"
                      >
                        {item.handle}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
                        item.isActive
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-[#DCE1E8]"
                      }`}
                    >
                      {item.isActive ? "ظاهر" : "مخفي"}
                    </span>
                  </div>
                  <p
                    className="text-xs font-mono text-slate-600 truncate"
                    dir="ltr"
                    title={item.url}
                  >
                    {item.url}
                  </p>
                </div>

                {!isViewer && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={`تحريك ${item.labelAr} للأعلى`}
                      disabled={disableRowActions || idx === 0}
                      onClick={() => handleMoveOrder(idx, -1)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-[#0F2036] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      title="نقل للأعلى"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      aria-label={`تحريك ${item.labelAr} للأسفل`}
                      disabled={
                        disableRowActions ||
                        idx === initialState.socialLinks.length - 1
                      }
                      onClick={() => handleMoveOrder(idx, 1)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-[#0F2036] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      title="نقل للأسفل"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      disabled={disableRowActions}
                      onClick={() => handleToggleActive(item)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {item.isActive ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                          <span>إخفاء</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-emerald-700" />
                          <span>إظهار</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={disableRowActions}
                      onClick={() => openEditModal(item)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#EEF3F8] text-xs font-semibold text-[#244976] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>تعديل</span>
                    </button>

                    <button
                      type="button"
                      disabled={disableRowActions}
                      onClick={() => {
                        setSocialError(null);
                        setDeleteTarget(item);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Add / Edit Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/55 p-4"
          onClick={() => {
            if (!socialBusy) setModalMode(null);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="social-modal-title"
            onSubmit={handleSocialModalSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-md border border-[#DCE1E8] bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DCE1E8]">
              <h3
                id="social-modal-title"
                className="text-sm font-bold text-[#0F2036]"
              >
                {modalMode === "add"
                  ? "إضافة رابط تواصل اجتماعي"
                  : "تعديل رابط التواصل الاجتماعي"}
              </h3>
              <button
                type="button"
                aria-label="إغلاق"
                disabled={socialBusy !== null}
                onClick={() => setModalMode(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-[#F7F8FA] hover:text-[#0F2036]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="social-platform"
                  className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                >
                  المنصة *
                </label>
                <select
                  id="social-platform"
                  value={socialForm.platform}
                  disabled={socialBusy !== null}
                  onChange={(e) =>
                    handlePlatformChange(e.target.value as SocialPlatformId)
                  }
                  className="w-full min-h-[44px] text-base md:text-xs rounded-md border border-[#DCE1E8] bg-white px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976]"
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.labelAr} ({p.labelEn})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="social-label-ar"
                    className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                  >
                    الاسم الظاهر (عربي) *
                  </label>
                  <input
                    id="social-label-ar"
                    type="text"
                    required
                    disabled={socialBusy !== null}
                    value={socialForm.labelAr}
                    onChange={(e) =>
                      setSocialForm((p) => ({ ...p, labelAr: e.target.value }))
                    }
                    className="w-full min-h-[44px] text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="social-label-en"
                    className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                  >
                    الاسم الظاهر (إنجليزي) *
                  </label>
                  <input
                    id="social-label-en"
                    type="text"
                    dir="ltr"
                    required
                    disabled={socialBusy !== null}
                    value={socialForm.labelEn}
                    onChange={(e) =>
                      setSocialForm((p) => ({ ...p, labelEn: e.target.value }))
                    }
                    className="w-full min-h-[44px] text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="social-handle"
                  className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                >
                  المعرّف / اسم الحساب (اختياري)
                </label>
                <input
                  id="social-handle"
                  type="text"
                  dir="ltr"
                  disabled={socialBusy !== null}
                  placeholder="@united_park_co"
                  value={socialForm.handle}
                  onChange={(e) =>
                    setSocialForm((p) => ({ ...p, handle: e.target.value }))
                  }
                  className="w-full min-h-[44px] font-mono text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976]"
                />
              </div>

              <div>
                <label
                  htmlFor="social-url"
                  className="block text-xs font-semibold text-[#0F2036] mb-1.5"
                >
                  الرابط المباشر (https:// فقط) *
                </label>
                <input
                  id="social-url"
                  type="url"
                  dir="ltr"
                  required
                  disabled={socialBusy !== null}
                  placeholder={selectedPlatformMeta.placeholderUrl}
                  value={socialForm.url}
                  onChange={(e) =>
                    setSocialForm((p) => ({ ...p, url: e.target.value }))
                  }
                  className="w-full min-h-[44px] font-mono text-base md:text-xs rounded-md border border-[#DCE1E8] px-3 py-2 text-[#0F2036] focus:outline-none focus:ring-2 focus:ring-[#244976]/25 focus:border-[#244976]"
                />
                <p className="text-xs text-slate-500 mt-1">
                  النطاقات المعتمدة:{" "}
                  <span className="font-mono" dir="ltr">
                    {selectedPlatformMeta.allowedHosts.join(", ")}
                  </span>
                </p>
              </div>

              <label className="inline-flex min-h-[44px] items-center gap-2.5 text-xs font-semibold text-[#0F2036] cursor-pointer">
                <input
                  type="checkbox"
                  checked={socialForm.isActive}
                  disabled={socialBusy !== null}
                  onChange={(e) =>
                    setSocialForm((p) => ({ ...p, isActive: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-[#DCE1E8] text-[#244976]"
                />
                <span>إظهار الرابط في الموقع العام</span>
              </label>
            </div>

            {socialError && (
              <div className="flex items-center gap-2 p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-900 text-xs">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{socialError}</span>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={() => setModalMode(null)}
                className="inline-flex min-h-[44px] items-center justify-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={socialBusy !== null}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2 rounded-md bg-[#244976] hover:bg-[#1B385C] text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {socialBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                    <span>جاري الحفظ...</span>
                  </>
                ) : (
                  <span>حفظ الرابط</span>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2036]/60 p-4"
          onClick={() => {
            if (!socialBusy) setDeleteTarget(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-social-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-md border border-rose-300 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="delete-social-title"
                    className="text-sm font-bold text-rose-950"
                  >
                    تأكيد حذف رابط التواصل
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {deleteTarget.labelAr} ({deleteTarget.labelEn})
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                disabled={socialBusy !== null}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-[#F7F8FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              هل تريد حذف هذا الرابط نهائيًا من قائمة القنوات الرسمية؟ يمكنك
              إخفاؤه بدل الحذف إذا كنت تخطط لإعادته لاحقًا.
            </p>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex min-h-[44px] items-center justify-center px-4 py-2 rounded-md border border-[#DCE1E8] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#0F2036] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={socialBusy !== null}
                onClick={handleDeleteConfirm}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 rounded-md bg-rose-700 hover:bg-rose-800 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {socialBusy === `delete:${deleteTarget.id}` ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                    <span>جاري الحذف...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    <span>تأكيد الحذف</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
